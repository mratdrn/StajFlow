[English](#english) · [Türkçe](#turkce)

<a id="english"></a>

# StajFlow

StajFlow is an internship application platform where students find opportunities and see how well their CV matches a posting before applying. Companies publish postings and evaluate candidates. Students track application outcomes on the same platform.

**[Live Demo](https://muratdurna-001-site1.jtempurl.com/)** · Available until February 6, 2027.

![Student internship listings with search filters and personalized compatibility scores](docs/screenshot/internship-listings.png)

## Student Experience

Students can filter internship postings, explore companies, and manage their applications in one place.

Before applying, they can review how their selected CV matches a posting and which requirements could not be verified in their CV. They can submit an application using their preferred CV and a cover letter.

Students can track application statuses and company decisions, and withdraw applications that are still under evaluation.

![A DevOps internship posting with a 65 percent compatibility score and requirements not verified in the CV](docs/screenshot/posting-compatibility.png)

## Company Experience

Companies can create internship postings, manage drafts, and update and republish past postings. They can filter incoming applications by posting, status, and score.

![Incoming applications and filters](docs/screenshot/company-incoming-applications.png)

Companies can review a candidate’s CV, cover letter, and compatibility score together to accept or reject an application.

![Candidate review and decision options](docs/screenshot/company-candidate-review.png)

## How Is the Compatibility Score Calculated?

CV and posting information is analyzed through Groq. The C# algorithm produces the compatibility score and explanation. Stored analyses are reused, and the evaluation recorded at application time is preserved. A score of 0% means that none of the criteria earned points in the calculation.

```mermaid
flowchart LR
    CV["CV text"] -->|Groq| DB[("Analyses · SQL Server")]
    POSTING["Posting text"] -->|Groq| DB
    DB --> SCORE["C# scoring"] --> RESULT["Score and explanation"]
```

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router, Vite, and CSS |
| Backend | ASP.NET Core Web API, C#, and .NET 10 |
| Database | SQL Server Express, Entity Framework Core 10, and Code First |
| Authentication | ASP.NET Core Identity, role-based authorization, and CSRF protection |
| AI Model | Groq API, openai/gpt-oss-120b |
| Analysis | PdfPig and a .NET background service |

Students can access their own CVs and applications. Companies can access applications submitted to their own postings. The Groq API key is stored in the backend, which also sends model requests.

## Local Setup

**Requirements**
.NET 10 SDK, Node.js 22.12 or later, npm, and a running SQL Server Express instance. A Groq API key is required for CV and posting analysis.

Run the following steps in Windows PowerShell from the project root directory.

### 1. Dependencies and HTTPS

```powershell
dotnet restore StajFlow.slnx
dotnet tool restore
npm --prefix frontend ci
.\frontend\scripts\setup-https.ps1
```

The HTTPS script creates and trusts the development certificate.

### 2. Configuration

Create `backend/.env` and enter your own Groq API key.

```dotenv
GROQ_API_KEY=your_groq_api_key_here
```

Set the API address in `frontend/.env`.

```dotenv
VITE_API_BASE_URL=https://localhost:7036
```

Configure the model and usage limits in the `Groq` section of [backend/appsettings.json](backend/appsettings.json).

### 3. Database

Update `ConnectionStrings.DefaultConnection` in `backend/appsettings.Development.json` to match your SQL Server connection.

The example connects to a local SQL Server Express instance using Windows authentication. Replace `Server` with the server name you use in SSMS and `Database` with your chosen database name.

```text
Server=.\SQLEXPRESS;Database=StajFlowDb;Trusted_Connection=True;Encrypt=True;TrustServerCertificate=True;
```

The following commands create the configured database if needed and apply the migrations.

```powershell
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet ef database update --project backend
```

### 4. Running the Application

Open two terminals in the project root directory.

**Backend**

```powershell
dotnet run --project backend --launch-profile https
```

**Frontend**

```powershell
npm --prefix frontend run dev
```

Open https://localhost:5173 in your browser. You can publish a posting using a company account, then upload a CV and apply using a student account.

**Build checks**

```powershell
dotnet build StajFlow.slnx
npm --prefix frontend run build
```

## Academic Use

StajFlow is a graduation project developed for academic purposes. The postings in the screenshots were prepared to demonstrate the platform and do not represent actual recruitment announcements from the companies. Company names, logos, and website addresses belong to their respective owners. There is no official partnership or affiliation with these organizations.

## Screenshots

<details>
<summary>Account Management (4)</summary>

<table>
  <tr>
    <td align="center"><a href="docs/screenshot/login.png"><img src="docs/screenshot/login.png" width="240" alt="Sign In"></a><br>Sign In</td>
    <td align="center"><a href="docs/screenshot/company-registration.png"><img src="docs/screenshot/company-registration.png" width="240" alt="Company Registration"></a><br>Company Registration</td>
    <td align="center"><a href="docs/screenshot/company-password-change.png"><img src="docs/screenshot/company-password-change.png" width="240" alt="Change Company Password"></a><br>Change Company Password</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/company-account-deletion.png"><img src="docs/screenshot/company-account-deletion.png" width="240" alt="Delete Company Account"></a><br>Delete Company Account</td>
  </tr>
</table>

</details>

<details>
<summary>Student Screens (10)</summary>

<table>
  <tr>
    <td align="center"><a href="docs/screenshot/student-resumes.png"><img src="docs/screenshot/student-resumes.png" width="240" alt="CV Management"></a><br>CV Management</td>
    <td align="center"><a href="docs/screenshot/student-application-form.png"><img src="docs/screenshot/student-application-form.png" width="240" alt="Application Form"></a><br>Application Form</td>
    <td align="center"><a href="docs/screenshot/student-applications.png"><img src="docs/screenshot/student-applications.png" width="240" alt="Application History"></a><br>Application History</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/internship-listings-header.png"><img src="docs/screenshot/internship-listings-header.png" width="240" alt="Listings Welcome Section"></a><br>Listings Welcome Section</td>
    <td align="center"><a href="docs/screenshot/public-internship-listings.png"><img src="docs/screenshot/public-internship-listings.png" width="240" alt="Public Internship Listings"></a><br>Public Internship Listings</td>
    <td align="center"><a href="docs/screenshot/internship-listings1.png"><img src="docs/screenshot/internship-listings1.png" width="240" alt="Student Internship Listings"></a><br>Student Internship Listings</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/company-directory.png"><img src="docs/screenshot/company-directory.png" width="240" alt="Company Directory"></a><br>Company Directory</td>
    <td align="center"><a href="docs/screenshot/student-accepted-applications.png"><img src="docs/screenshot/student-accepted-applications.png" width="240" alt="Accepted Applications"></a><br>Accepted Applications</td>
    <td align="center"><a href="docs/screenshot/student-accepted-application-details.png"><img src="docs/screenshot/student-accepted-application-details.png" width="240" alt="Accepted Application Details"></a><br>Accepted Application Details</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/student-application-withdrawal.png"><img src="docs/screenshot/student-application-withdrawal.png" width="240" alt="Withdraw Application"></a><br>Withdraw Application</td>
  </tr>
</table>

</details>

<details>
<summary>Company Screens (7)</summary>

<table>
  <tr>
    <td align="center"><a href="docs/screenshot/company-create-posting.png"><img src="docs/screenshot/company-create-posting.png" width="240" alt="Create Posting"></a><br>Create Posting</td>
    <td align="center"><a href="docs/screenshot/company-draft-postings.png"><img src="docs/screenshot/company-draft-postings.png" width="240" alt="Draft Postings"></a><br>Draft Postings</td>
    <td align="center"><a href="docs/screenshot/company-archived-postings.png"><img src="docs/screenshot/company-archived-postings.png" width="240" alt="Past Postings"></a><br>Past Postings</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/company-profile.png"><img src="docs/screenshot/company-profile.png" width="240" alt="Company Profile"></a><br>Company Profile</td>
    <td align="center"><a href="docs/screenshot/company-published-postings.png"><img src="docs/screenshot/company-published-postings.png" width="240" alt="Published Postings"></a><br>Published Postings</td>
    <td align="center"><a href="docs/screenshot/company-applications-posting-filter.png"><img src="docs/screenshot/company-applications-posting-filter.png" width="240" alt="Filter Applications by Posting"></a><br>Filter Applications by Posting</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/company-candidate-scores.png"><img src="docs/screenshot/company-candidate-scores.png" width="240" alt="Compare Candidate Scores"></a><br>Compare Candidate Scores</td>
  </tr>
</table>

</details>

---

<a id="turkce"></a>

# StajFlow

StajFlow, öğrencilerin staj ilanlarını bulup başvurmadan önce CV’lerinin ilanla ne kadar örtüştüğünü görebildiği bir staj başvuru platformudur. Şirketler ilan yayımlar ve adayları değerlendirir. Öğrenciler başvurularının sonucunu aynı platformdan takip eder.

**[Canlı Demo](https://muratdurna-001-site1.jtempurl.com/)** · 6 Şubat 2027’ye kadar erişilebilir.

![Öğrenci ilan listesinde arama filtreleri ve ilanlara özel uyumluluk puanları](docs/screenshot/internship-listings.png)

## Öğrenci Deneyimi

Öğrenci, staj ilanlarını filtreleyebilir, şirketleri inceleyebilir ve başvurularını tek yerden yönetebilir.

Başvuru öncesinde seçtiği CV’nin ilanla uyumunu ve CV’de doğrulanamayan beklentileri görebilir. İstediği özgeçmişi seçip ön yazı ekleyerek başvurusunu gönderebilir.

Başvurularının durumunu ve şirketlerin kararlarını takip edebilir, değerlendirme aşamasındaki başvurusunu geri çekebilir.

![DevOps staj ilanında yüzde 65 uyumluluk ve CV’de doğrulanamayan beklentiler](docs/screenshot/posting-compatibility.png)

## Şirket Deneyimi

Şirket, staj ilanları oluşturabilir, taslaklarını yönetebilir ve geçmiş ilanlarını güncelleyerek yeniden yayımlayabilir. Gelen başvuruları ilan, durum ve puana göre filtreleyebilir.

![Gelen başvurular ve filtreler](docs/screenshot/company-incoming-applications.png)

Adayın CV’sini, ön yazısını ve uyumluluk puanını birlikte değerlendirerek kabul veya ret kararı verebilir.

![Aday inceleme ve karar seçenekleri](docs/screenshot/company-candidate-review.png)

## Uyumluluk Puanı Nasıl Hesaplanır?

CV ve ilan bilgileri Groq ile analiz edilir, uyumluluk puanı ve açıklaması C# algoritmasıyla üretilir. Kayıtlı analizler yeniden kullanılır ve başvuru anındaki sonuç korunur. %0, hesaplama sonucunda hiçbir kriterden puan alınmadığını belirtir.

```mermaid
flowchart LR
    CV["CV metni"] -->|Groq| DB[("Analizler · SQL Server")]
    ILAN["İlan metni"] -->|Groq| DB
    DB --> PUAN["C# ile puanlama"] --> SONUC["Skor ve açıklama"]
```


## Teknik Yapı

| Katman | Kullanılan teknoloji |
|---|---|
| Arayüz | React 19, React Router, Vite ve CSS |
| Backend | ASP.NET Core Web API, C# ve .NET 10 |
| Veritabanı | SQL Server Express, Entity Framework Core 10 ve Code First|
| Kimlik Doğrulama | ASP.NET Core Identity, rol tabanlı yetkilendirme, CSRF koruması |
| AI Modeli | Groq API, openai/gpt-oss-120b|
| Analiz | PdfPig ve .NET arka plan servisi |

Öğrenciler kendi CV ve başvurularına, şirketler ise kendi ilanlarına gelen başvurulara erişebilir. Groq API anahtarı backend’de saklanır ve model istekleri backend üzerinden gönderilir.

## Yerel Kurulum

**Gereksinimler** 
.NET 10 SDK, Node.js 22.12 veya üzeri, npm ve çalışan bir SQL Server Express örneği. CV ve ilan analizleri için Groq API anahtarı gerekir.

Adımları Windows PowerShell’de proje kök dizininden uygulayın.

### 1. Bağımlılıklar ve HTTPS

```powershell
dotnet restore StajFlow.slnx
dotnet tool restore
npm --prefix frontend ci
.\frontend\scripts\setup-https.ps1
```

HTTPS betiği geliştirme sertifikasını oluşturur ve güvenilir olarak işaretler.

### 2. Yapılandırma

`backend/.env` dosyasını oluşturup kendi Groq anahtarınızı girin.

```dotenv
GROQ_API_KEY=buraya_kendi_groq_anahtarinizi_yazin
```

`frontend/.env` dosyasına API adresini yazın.

```dotenv
VITE_API_BASE_URL=https://localhost:7036
```

Model ve kullanım sınırları [backend/appsettings.json](backend/appsettings.json) dosyasındaki `Groq` bölümünden ayarlanır.

### 3. Veritabanı

`backend/appsettings.Development.json` dosyasındaki `ConnectionStrings.DefaultConnection` değerini kendi SQL Server bağlantınıza göre düzenleyin.

Örnek bağlantı, Windows kimlik doğrulamasıyla yerel SQL Server Express örneğine bağlanır. `Server` alanını SSMS’te bağlandığınız sunucu adıyla, `Database` alanını oluşturmak istediğiniz veritabanı adıyla değiştirin.

```text
Server=.\SQLEXPRESS;Database=StajFlowDb;Trusted_Connection=True;Encrypt=True;TrustServerCertificate=True;
```

Aşağıdaki komut, bağlantıda belirttiğiniz veritabanını yoksa oluşturur ve migration’ları uygular. 

```powershell
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet ef database update --project backend
```

### 4. Çalıştırma

Proje kökünde iki ayrı terminal açın.

**Backend**

```powershell
dotnet run --project backend --launch-profile https
```

**Frontend**

```powershell
npm --prefix frontend run dev
```

Tarayıcıda https://localhost:5173 adresini açın. Şirket hesabıyla ilan yayımlayabilir, öğrenci hesabıyla CV yükleyip başvurabilirsiniz.

**Derleme kontrolü**

```powershell
dotnet build StajFlow.slnx
npm --prefix frontend run build
```

## Akademik kullanım

StajFlow, akademik amaçla geliştirilmiş bir bitirme projesidir. Ekran görüntülerindeki ilanlar platformun işleyişini göstermek için hazırlanmıştır ve şirketlerin gerçek işe alım duyurularını temsil etmez. Kullanılan şirket adları, logolar ve web adresleri ilgili kuruluşlara aittir. Bu kuruluşlarla resmî bir iş birliği veya bağlantı bulunmamaktadır.

## Ekran Görüntüleri

<details>
<summary>Hesap işlemleri (4)</summary>

<table>
  <tr>
    <td align="center"><a href="docs/screenshot/login.png"><img src="docs/screenshot/login.png" width="240" alt="Giriş"></a><br>Giriş</td>
    <td align="center"><a href="docs/screenshot/company-registration.png"><img src="docs/screenshot/company-registration.png" width="240" alt="Şirket hesabı oluşturma"></a><br>Şirket hesabı oluşturma</td>
    <td align="center"><a href="docs/screenshot/company-password-change.png"><img src="docs/screenshot/company-password-change.png" width="240" alt="Şirket hesabında şifre değiştirme"></a><br>Şirket hesabında şifre değiştirme</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/company-account-deletion.png"><img src="docs/screenshot/company-account-deletion.png" width="240" alt="Şirket hesabını silme"></a><br>Şirket hesabını silme</td>
  </tr>
</table>

</details>

<details>
<summary>Öğrenci ekranları (10)</summary>

<table>
  <tr>
    <td align="center"><a href="docs/screenshot/student-resumes.png"><img src="docs/screenshot/student-resumes.png" width="240" alt="Özgeçmişler"></a><br>Özgeçmişler</td>
    <td align="center"><a href="docs/screenshot/student-application-form.png"><img src="docs/screenshot/student-application-form.png" width="240" alt="Başvuru formu"></a><br>Başvuru formu</td>
    <td align="center"><a href="docs/screenshot/student-applications.png"><img src="docs/screenshot/student-applications.png" width="240" alt="Başvuru geçmişi"></a><br>Başvuru geçmişi</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/internship-listings-header.png"><img src="docs/screenshot/internship-listings-header.png" width="240" alt="İlan sayfası karşılama alanı"></a><br>İlan sayfası karşılama alanı</td>
    <td align="center"><a href="docs/screenshot/public-internship-listings.png"><img src="docs/screenshot/public-internship-listings.png" width="240" alt="Ziyaretçi ilan listesi"></a><br>Ziyaretçi ilan listesi</td>
    <td align="center"><a href="docs/screenshot/internship-listings1.png"><img src="docs/screenshot/internship-listings1.png" width="240" alt="Öğrenci ilan listesi"></a><br>Öğrenci ilan listesi</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/company-directory.png"><img src="docs/screenshot/company-directory.png" width="240" alt="Şirket dizini"></a><br>Şirket dizini</td>
    <td align="center"><a href="docs/screenshot/student-accepted-applications.png"><img src="docs/screenshot/student-accepted-applications.png" width="240" alt="Kabul edilen başvurular"></a><br>Kabul edilen başvurular</td>
    <td align="center"><a href="docs/screenshot/student-accepted-application-details.png"><img src="docs/screenshot/student-accepted-application-details.png" width="240" alt="Kabul edilen başvurunun ayrıntıları"></a><br>Kabul edilen başvurunun ayrıntıları</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/student-application-withdrawal.png"><img src="docs/screenshot/student-application-withdrawal.png" width="240" alt="Başvuruyu geri çekme"></a><br>Başvuruyu geri çekme</td>
  </tr>
</table>

</details>

<details>
<summary>Şirket ekranları (7)</summary>

<table>
  <tr>
    <td align="center"><a href="docs/screenshot/company-create-posting.png"><img src="docs/screenshot/company-create-posting.png" width="240" alt="Yeni ilan"></a><br>Yeni ilan</td>
    <td align="center"><a href="docs/screenshot/company-draft-postings.png"><img src="docs/screenshot/company-draft-postings.png" width="240" alt="Taslak ilanlar"></a><br>Taslak ilanlar</td>
    <td align="center"><a href="docs/screenshot/company-archived-postings.png"><img src="docs/screenshot/company-archived-postings.png" width="240" alt="Geçmiş ilanlar"></a><br>Geçmiş ilanlar</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/company-profile.png"><img src="docs/screenshot/company-profile.png" width="240" alt="Şirket profili"></a><br>Şirket profili</td>
    <td align="center"><a href="docs/screenshot/company-published-postings.png"><img src="docs/screenshot/company-published-postings.png" width="240" alt="Yayındaki ilanlar"></a><br>Yayındaki ilanlar</td>
    <td align="center"><a href="docs/screenshot/company-applications-posting-filter.png"><img src="docs/screenshot/company-applications-posting-filter.png" width="240" alt="Başvuruları ilana göre filtreleme"></a><br>Başvuruları ilana göre filtreleme</td>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshot/company-candidate-scores.png"><img src="docs/screenshot/company-candidate-scores.png" width="240" alt="Aday puanlarını karşılaştırma"></a><br>Aday puanlarını karşılaştırma</td>
  </tr>
</table>

</details>
