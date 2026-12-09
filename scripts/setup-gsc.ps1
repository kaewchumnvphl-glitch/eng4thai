<#>
.SYNOPSIS
Setup Google Search Console for eng4thai.vercel.app
Generates sitemap.xml, robots.txt, and provides step-by-step verification guide.
#>

$ErrorActionPreference = 'Stop'

$siteUrl = "https://eng4thai.vercel.app"
$projectRoot = "C:\Users\kaewc\Documents\Default Project\eng4thai"
$publicDir = Join-Path $projectRoot "public"

Write-Host "=== Eng4Thai Google Search Console Setup ===" -ForegroundColor Cyan
Write-Host "Site: $siteUrl" -ForegroundColor Gray
Write-Host "Project: $projectRoot" -ForegroundColor Gray
Write-Host ""

# 1. Ensure public directory exists
if (-not (Test-Path $publicDir)) {
    New-Item -ItemType Directory -Path $publicDir -Force | Out-Null
    Write-Host "Created public directory" -ForegroundColor Green
}

# 2. Generate robots.txt
$robotsContent = @"
User-agent: *
Allow: /

# Disallow admin and API routes
Disallow: /admin/
Disallow: /api/
Disallow: /_next/
Disallow: /static/

# Sitemap location
Sitemap: $siteUrl/sitemap.xml
"@

$robotsPath = Join-Path $publicDir "robots.txt"
Set-Content -Path $robotsPath -Value $robotsContent -Encoding UTF8
Write-Host "✅ Generated robots.txt" -ForegroundColor Green

# 3. Generate sitemap.xml (static list of all 29 posts)
$posts = @(
    @{ slug = ""; priority = "1.0"; changefreq = "daily" },
    @{ slug = "/posts/post-108-bbc-6-minute-english-classroom-guide"; priority = "0.9"; changefreq = "weekly" },
    @{ slug = "/posts/post-107-breaking-news-english-7-levels-worksheets"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-106-oxford-3000-5000-word-lists-pdf"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-105-extensive-reading-graded-stories-free"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-104-english-grammar-visual-reference-british-council"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-103-voa-learning-english-slow-clear-american"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-102-classroom-warm-up-speaking-games-pdf"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-101-cambridge-free-practice-self-study-roadmap"; priority = "0.9"; changefreq = "weekly" },
    @{ slug = "/posts/post-stop-watching-movies-subtitles"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-3column-vocabulary-notebook"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-4-tense-patterns-cover-80"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-jigsaw-newsroom-lesson-plan"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-extensive-reading-ladder-template"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-self-study-roadmap-cambridge-placement"; priority = "0.9"; changefreq = "weekly" },
    @{ slug = "/posts/post-12-phrasal-verbs-thai-professionals"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-bbc-6-minute-english-complete-guide"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-youtube-channels-listening"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-academic-word-list-awl"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-conditionals-mastery"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-20-idioms-daily-conversation"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-ielts-reading-strategies"; priority = "0.9"; changefreq = "weekly" },
    @{ slug = "/posts/post-assessment-techniques-teachers"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-news-reading-strategy"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-podcast-recommendations"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-writing-strategies-thai-learners"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-speaking-practice-techniques"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-comprehensive-resource-guide"; priority = "1.0"; changefreq = "daily" },
    @{ slug = "/posts/post-business-english-email-meetings"; priority = "0.8"; changefreq = "weekly" },
    @{ slug = "/posts/post-ai-tools-language-learning"; priority = "0.8"; changefreq = "weekly" }
)

$today = Get-Date -Format "yyyy-MM-dd"
$sitemap = @"
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
"@

foreach ($post in $posts) {
    $url = $siteUrl + $post.slug
    $sitemap += @"
  <url>
    <loc>$url</loc>
    <lastmod>$today</lastmod>
    <changefreq>$($post.changefreq)</changefreq>
    <priority>$($post.priority)</priority>
    <xhtml:link rel="alternate" hreflang="th" href="$url" />
    <xhtml:link rel="alternate" hreflang="en" href="$url" />
    <xhtml:link rel="alternate" hreflang="x-default" href="$url" />
  </url>
"@
}

$sitemap += "</urlset>"

$sitemapPath = Join-Path $publicDir "sitemap.xml"
Set-Content -Path $sitemapPath -Value $sitemap -Encoding UTF8
Write-Host "✅ Generated sitemap.xml with $($posts.Count) URLs" -ForegroundColor Green

# 4. Generate verification HTML file (for HTML tag method)
$verificationMeta = '<meta name="google-site-verification" content="YOUR_VERIFICATION_CODE_HERE" />'
$verifyHtml = @"
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <title>Eng4Thai - Google Site Verification</title>
    $verificationMeta
    <meta name="robots" content="noindex">
</head>
<body>
    <h1>Google Site Verification</h1>
    <p>Replace YOUR_VERIFICATION_CODE_HERE with the code from Google Search Console.</p>
    <p>Then redeploy to Vercel.</p>
</body>
</html>
"@

$verifyPath = Join-Path $publicDir "google-verification.html"
Set-Content -Path $verifyPath -Value $verifyHtml -Encoding UTF8
Write-Host "✅ Generated google-verification.html (add verification code)" -ForegroundColor Yellow

# 5. Output next steps
Write-Host ""
Write-Host "=== NEXT STEPS (Manual - 5 minutes) ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "1️⃣  OPEN GOOGLE SEARCH CONSOLE" -ForegroundColor Green
Write-Host "   Go to: https://search.google.com/search-console" -ForegroundColor Gray
Write-Host ""
Write-Host "2️⃣  ADD PROPERTY" -ForegroundColor Green
Write-Host "   - Click 'Add Property' (top left)" -ForegroundColor Gray
Write-Host "   - Select 'URL prefix' (not Domain)" -ForegroundColor Gray
Write-Host "   - Enter: $siteUrl" -ForegroundColor Gray
Write-Host ""
Write-Host "3️⃣  VERIFY OWNERSHIP (Choose ONE method)" -ForegroundColor Green
Write-Host ""
Write-Host "   METHOD A: HTML TAG (Recommended - Fastest)" -ForegroundColor Yellow
Write-Host "   - Select 'HTML tag' tab" -ForegroundColor Gray
Write-Host "   - Copy the meta tag content value" -ForegroundColor Gray
Write-Host "   - Edit: $verifyPath" -ForegroundColor Gray
Write-Host "   - Replace YOUR_VERIFICATION_CODE_HERE with the code" -ForegroundColor Gray
Write-Host "   - Save → git add/commit/push → Vercel auto-deploy" -ForegroundColor Gray
Write-Host ""
Write-Host "   METHOD B: HTML FILE UPLOAD" -ForegroundColor Yellow
Write-Host "   - Download the HTML file from GSC" -ForegroundColor Gray
Write-Host "   - Save to: $publicDir\google[random].html" -ForegroundColor Gray
Write-Host "   - git add/commit/push → Vercel auto-deploy" -ForegroundColor Gray
Write-Host ""
Write-Host "   METHOD C: DNS RECORD (If you own domain)" -ForegroundColor Yellow
Write-Host "   - Add TXT record to your DNS provider" -ForegroundColor Gray
Write-Host ""
Write-Host "4️⃣  SUBMIT SITEMAP" -ForegroundColor Green
Write-Host "   - Go to 'Sitemaps' in left menu" -ForegroundColor Gray
Write-Host "   - Add: sitemap.xml" -ForegroundColor Gray
Write-Host "   - Click Submit" -ForegroundColor Gray
Write-Host ""
Write-Host "5️⃣  REQUEST INDEXING (Priority pages)" -ForegroundColor Green
Write-Host "   - Go to 'URL Inspection' (magnifying glass icon)" -ForegroundColor Gray
Write-Host "   - Enter each URL below → 'Request Indexing':" -ForegroundColor Gray
$priorityUrls = @(
    "$siteUrl/",
    "$siteUrl/posts/post-108-bbc-6-minute-english-classroom-guide",
    "$siteUrl/posts/post-101-cambridge-free-practice-self-study-roadmap",
    "$siteUrl/posts/post-110-3column-vocabulary-notebook",
    "$siteUrl/posts/post-111-4-tense-patterns-cover-80",
    "$siteUrl/posts/post-112-jigsaw-newsroom-lesson-plan",
    "$siteUrl/posts/post-117-youtube-channels-listening",
    "$siteUrl/posts/post-118-academic-word-list-awl",
    "$siteUrl/posts/post-121-ielts-reading-strategies",
    "$siteUrl/posts/post-127-comprehensive-resource-guide"
)
$priorityUrls | ForEach-Object { Write-Host "   - $_" -ForegroundColor Gray }
Write-Host ""
Write-Host "=== FILES CREATED ===" -ForegroundColor Cyan
Write-Host "📄 $robotsPath" -ForegroundColor Gray
Write-Host "📄 $sitemapPath" -ForegroundColor Gray
Write-Host "📄 $verifyPath (edit this!)" -ForegroundColor Gray
Write-Host ""
Write-Host "=== DEPLOY ===" -ForegroundColor Cyan
Write-Host "git add public/robots.txt public/sitemap.xml public/google-verification.html" -ForegroundColor Gray
Write-Host "git commit -m 'chore: add sitemap, robots.txt, GSC verification'" -ForegroundColor Gray
Write-Host "git push origin main" -ForegroundColor Gray
Write-Host ""
Write-Host "✅ Done! Vercel will auto-deploy. Then verify in GSC." -ForegroundColor Green