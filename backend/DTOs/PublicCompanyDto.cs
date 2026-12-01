namespace StajFlow.Api.DTOs;

public record PublicCompanyDto(int Id, string Name, string? Industry, string? Location,
    string? Description, string? WebsiteUrl, string? LogoUrl, int OpenPostingCount);
