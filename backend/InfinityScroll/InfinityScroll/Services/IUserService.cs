using InfinityScroll.Models;

namespace InfinityScroll.Services;

public interface IUserService
{
    PagedResponse<UserDto> GetUsers(int pageNumber, int pageSize);
}

