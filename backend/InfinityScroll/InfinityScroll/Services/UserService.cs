using InfinityScroll.Models;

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

    public PagedResponse<UserDto> GetUsers(int pageNumber, int pageSize)
    {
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

