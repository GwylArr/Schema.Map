using Asp.Versioning;
using Microsoft.AspNetCore.Mvc.ApiExplorer;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi;
using Swashbuckle.AspNetCore.SwaggerGen;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Api.Management.OpenApi;
using Umbraco.Cms.Api.Common.OpenApi;
using Microsoft.AspNetCore.Authorization;
using Schema.Map.Authorization;
using Schema.Map.Services;

namespace Schema.Map.Composers
{
    public class SchemaMapApiComposer : IComposer
    {
        public void Compose(IUmbracoBuilder builder)
        {
            builder.Services.AddSingleton<IMappingStore, MappingStore>();
            builder.Services.AddSingleton<IDoctypeDefaultStore, DoctypeDefaultStore>();
            builder.Services.AddScoped<ISchemaMapService, SchemaMapService>();

            builder.Services.AddSingleton<IAuthorizationHandler, SchemaMapPermissionHandler>();
            builder.Services.AddAuthorization(o =>
            {
                o.AddPolicy(SchemaMapPermissions.Policies.EditDefaults, p =>
                    p.Requirements.Add(new SchemaMapPermissionRequirement(SchemaMapPermissions.EditDefaults)));
            });

            // Tag helpers are discovered via @addTagHelper in the consuming site's _ViewImports.cshtml.

            builder.Services.AddSingleton<IOperationIdHandler, CustomOperationHandler>();

            builder.Services.Configure<SwaggerGenOptions>(opt =>
            {
                // Separate Swagger document for this package, used to generate the TypeScript client.
                opt.SwaggerDoc(Constants.ApiName, new OpenApiInfo
                {
                    Title = "Schema.Map Backoffice API",
                    Version = "1.0",
                });

                // Umbraco authentication for the Swagger document (https://github.com/umbraco/Umbraco-CMS/pull/15699).
                opt.OperationFilter<SchemaMapOperationSecurityFilter>();
            });
        }

        public class SchemaMapOperationSecurityFilter : BackOfficeSecurityRequirementsOperationFilterBase
        {
            protected override string ApiName => Constants.ApiName;
        }

        // Generates concise operation IDs so the TypeScript client has short method names.
        public class CustomOperationHandler : OperationIdHandler
        {
            public CustomOperationHandler(IOptions<ApiVersioningOptions> apiVersioningOptions) : base(apiVersioningOptions)
            {
            }

            protected override bool CanHandle(ApiDescription apiDescription, ControllerActionDescriptor controllerActionDescriptor)
            {
                return controllerActionDescriptor.ControllerTypeInfo.Namespace?.StartsWith("Schema.Map.Controllers", comparisonType: StringComparison.InvariantCultureIgnoreCase) is true;
            }

            public override string Handle(ApiDescription apiDescription) => $"{apiDescription.ActionDescriptor.RouteValues["action"]}";
        }
    }
}
