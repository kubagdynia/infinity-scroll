namespace InfinityScroll.Services;

public sealed class ApiSimulationOptions
{
    public const string SectionName = "ApiSimulation";

    public bool IsEnabled { get; set; } = false;

    public int MinDelayMilliseconds { get; set; } = 1000;

    public int MaxDelayMilliseconds { get; set; } = 2000;
}