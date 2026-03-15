using InfinityScroll.Models;

namespace InfinityScroll.Services;

public interface IUserService
{
    Task<PagedResponse<UserDto>> GetUsersAsync(int pageNumber, int pageSize, CancellationToken cancellationToken = default);
}

