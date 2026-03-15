using InfinityScroll.Services;

namespace InfinityScroll.Endpoints;

public static class UserEndpointsExtensions
{
    private const int MaxPageSize = 100;

    public static WebApplication MapUserEndpoints(this WebApplication app)
    {
        app.MapGet("/api/v1/users", async (IUserService userService, int pageNumber = 1, int pageSize = 20, CancellationToken cancellationToken = default) =>
            {
                var validationErrors = new Dictionary<string, string[]>();

                if (pageNumber < 1)
                {
                    validationErrors[nameof(pageNumber)] = ["PageNumber must be greater than 0."];
                }

                if (pageSize < 1)
                {
                    validationErrors[nameof(pageSize)] = ["PageSize must be greater than 0."];
                }
                else if (pageSize > MaxPageSize)
                {
                    validationErrors[nameof(pageSize)] = [$"PageSize must be less than or equal to {MaxPageSize}."];
                }

                if (validationErrors.Count > 0)
                {
                    return Results.ValidationProblem(validationErrors);
                }

                var response = await userService.GetUsersAsync(pageNumber, pageSize, cancellationToken);

                return Results.Ok(response);
            })
            .WithName("GetUsers");

        return app;
    }
}

