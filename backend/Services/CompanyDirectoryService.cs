using Microsoft.EntityFrameworkCore;
using StajFlow.Api.Data;
using StajFlow.Api.DTOs;
using StajFlow.Api.Entities;

namespace StajFlow.Api.Services;

public class CompanyDirectoryService(ApplicationDbContext context)
{
    private IQueryable<PublicCompanyDto> Query(string? keyword = null, int? id = null)
    {
        var now = DateTimeOffset.UtcNow;
        var companies = context.CompanyProfiles.AsNoTracking();
        if (id.HasValue) companies = companies.Where(company => company.Id == id.Value);
        var term = keyword?.Trim();
        if (!string.IsNullOrEmpty(term))
            companies = companies.Where(company => company.Name.Contains(term) ||
                (company.Industry != null && company.Industry.Contains(term)) ||
                (company.Location != null && company.Location.Contains(term)));
        return companies.OrderBy(company => company.Name).ThenBy(company => company.Id)
            .Select(company => new PublicCompanyDto(company.Id, company.Name, company.Industry,
                company.Location, company.Description, company.WebsiteUrl,
                company.LogoVersion.HasValue ? "/api/companies/" + company.Id + "/logo?v=" + company.LogoVersion.Value.ToString().ToLower() : null,
                company.InternshipPostings.Count(posting => posting.Status == PostingStatus.Published &&
                    (posting.ApplicationDeadline == null || posting.ApplicationDeadline > now))));
    }

    public Task<PagedResult<PublicCompanyDto>> ListAsync(string? keyword, int page, CancellationToken cancellationToken) =>
        Query(keyword).ToPageAsync(page, 9, cancellationToken);

    public Task<PublicCompanyDto?> GetAsync(int id, CancellationToken cancellationToken) =>
        Query(id: id).SingleOrDefaultAsync(cancellationToken);
}
