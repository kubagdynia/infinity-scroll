using InfinityScroll.Models;
using Microsoft.Extensions.Options;

namespace InfinityScroll.Services;

public class UserService : IUserService
{
    private static readonly string[] FirstNames =
    [
        "Jan", "Anna", "Piotr", "Katarzyna", "Tomasz", "Agnieszka", "Michał", "Magdalena", "Paweł", "Joanna"
    ];

    private static readonly string[] LastNames =
    [
        "Nowak", "Kowalski", "Wiśniewski", "Wójcik", "Kowalczyk", "Kamińska", "Lewandowski", "Zielińska", "Szymański", "Woźniak"
    ];

    private static readonly string[] Streets =
    [
        "Lipowa", "Klonowa", "Szkolna", "Polna", "Leśna", "Słoneczna", "Krótka", "Ogrodowa", "Kościelna", "Brzozowa"
    ];

    private readonly IReadOnlyList<UserDto> _users = Enumerable.Range(1, 500)
        .Select(index => new UserDto(
            index,
            FirstNames[(index - 1) % FirstNames.Length],
            LastNames[(index - 1) % LastNames.Length],
            18 + ((index - 1) % 48),
            $"ul. {Streets[(index - 1) % Streets.Length]} {index}, {20 + ((index - 1) % 70):00}-{100 + ((index - 1) % 900):000} Warszawa"))
        .ToArray();

    private readonly ApiSimulationOptions _apiSimulationOptions;
    private readonly ILogger<UserService> _logger;

    public UserService(IOptions<ApiSimulationOptions> apiSimulationOptions, ILogger<UserService> logger)
    {
        _apiSimulationOptions = apiSimulationOptions.Value;
        _logger = logger;
    }

    public async Task<PagedResponse<UserDto>> GetUsersAsync(int pageNumber, int pageSize, CancellationToken cancellationToken = default)
    {
        if (_apiSimulationOptions.IsEnabled)
        {
            var delayMilliseconds = Random.Shared.Next(
                _apiSimulationOptions.MinDelayMilliseconds,
                _apiSimulationOptions.MaxDelayMilliseconds + 1);

            _logger.LogInformation("Simulated API delay: {DelayMilliseconds} ms", delayMilliseconds);

            await Task.Delay(delayMilliseconds, cancellationToken);
        }

        var totalItems = _users.Count;
        var totalPages = totalItems == 0 ? 0 : (int)Math.Ceiling(totalItems / (double)pageSize);
        var items = _users
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToArray();

        return new PagedResponse<UserDto>(
            items,
            pageNumber,
            pageSize,
            totalItems,
            totalPages,
            pageNumber < totalPages,
            pageNumber > 1);
    }
}

