-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'ANALYST',
    "avatar" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLogin" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "details" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Article" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "sourceLogo" TEXT,
    "author" TEXT,
    "content" TEXT,
    "summary" TEXT,
    "publishedAt" DATETIME NOT NULL,
    "ingestedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isAnalyzed" BOOLEAN NOT NULL DEFAULT false,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isBookmarked" BOOLEAN NOT NULL DEFAULT false,
    "severity" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "category" TEXT NOT NULL DEFAULT 'General',
    "tags" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en'
);

-- CreateTable
CREATE TABLE "ThreatAnalysis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "articleId" TEXT NOT NULL,
    "executiveSummary" TEXT NOT NULL,
    "technicalSummary" TEXT NOT NULL,
    "riskAssessment" TEXT NOT NULL,
    "recommendedActions" TEXT NOT NULL,
    "threatActors" TEXT,
    "malwareFamilies" TEXT,
    "attackCampaigns" TEXT,
    "exploitedTech" TEXT,
    "confidenceScore" REAL NOT NULL DEFAULT 0,
    "analysisModel" TEXT NOT NULL DEFAULT 'gemini-1.5-flash',
    "analyzedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ThreatAnalysis_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "IOC" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "context" TEXT,
    "articleId" TEXT NOT NULL,
    "firstSeen" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeen" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "count" INTEGER NOT NULL DEFAULT 1,
    "tags" TEXT,
    CONSTRAINT "IOC_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CVE" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cveId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "cvssScore" REAL,
    "cvssVector" TEXT,
    "severity" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "publishedDate" DATETIME,
    "modifiedDate" DATETIME,
    "isExploited" BOOLEAN NOT NULL DEFAULT false,
    "isKev" BOOLEAN NOT NULL DEFAULT false,
    "kevDateAdded" DATETIME,
    "affectedProducts" TEXT,
    "references" TEXT,
    "patchAvailable" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ArticleCVE" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "articleId" TEXT NOT NULL,
    "cveId" TEXT NOT NULL,
    CONSTRAINT "ArticleCVE_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ArticleCVE_cveId_fkey" FOREIGN KEY ("cveId") REFERENCES "CVE" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ThreatActor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "aliases" TEXT,
    "description" TEXT,
    "type" TEXT,
    "origin" TEXT,
    "motivation" TEXT,
    "firstSeen" DATETIME,
    "lastSeen" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "targetSectors" TEXT,
    "targetRegions" TEXT,
    "tools" TEXT,
    "malware" TEXT,
    "ttps" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ArticleActor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "articleId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    CONSTRAINT "ArticleActor_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ArticleActor_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "ThreatActor" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MitreTechnique" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "techniqueId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "tactic" TEXT NOT NULL,
    "isSubTechnique" BOOLEAN NOT NULL DEFAULT false,
    "parentId" TEXT,
    "url" TEXT,
    "detection" TEXT,
    "mitigation" TEXT,
    "platforms" TEXT
);

-- CreateTable
CREATE TABLE "ArticleMitre" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "articleId" TEXT NOT NULL,
    "techniqueId" TEXT NOT NULL,
    CONSTRAINT "ArticleMitre_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ArticleMitre_techniqueId_fkey" FOREIGN KEY ("techniqueId") REFERENCES "MitreTechnique" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'DAILY',
    "content" TEXT NOT NULL,
    "htmlContent" TEXT,
    "generatedBy" TEXT,
    "dateFrom" DATETIME NOT NULL,
    "dateTo" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Report_generatedBy_fkey" FOREIGN KEY ("generatedBy") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "sessionId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "context" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "IngestLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "source" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "articlesFound" INTEGER NOT NULL DEFAULT 0,
    "articlesNew" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "duration" INTEGER,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "AuditLog_userId_idx" ON "AuditLog"("userId");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Article_url_key" ON "Article"("url");

-- CreateIndex
CREATE INDEX "Article_severity_idx" ON "Article"("severity");

-- CreateIndex
CREATE INDEX "Article_category_idx" ON "Article"("category");

-- CreateIndex
CREATE INDEX "Article_publishedAt_idx" ON "Article"("publishedAt");

-- CreateIndex
CREATE INDEX "Article_source_idx" ON "Article"("source");

-- CreateIndex
CREATE INDEX "Article_isAnalyzed_idx" ON "Article"("isAnalyzed");

-- CreateIndex
CREATE UNIQUE INDEX "ThreatAnalysis_articleId_key" ON "ThreatAnalysis"("articleId");

-- CreateIndex
CREATE INDEX "IOC_type_idx" ON "IOC"("type");

-- CreateIndex
CREATE INDEX "IOC_value_idx" ON "IOC"("value");

-- CreateIndex
CREATE INDEX "IOC_articleId_idx" ON "IOC"("articleId");

-- CreateIndex
CREATE UNIQUE INDEX "IOC_type_value_key" ON "IOC"("type", "value");

-- CreateIndex
CREATE UNIQUE INDEX "CVE_cveId_key" ON "CVE"("cveId");

-- CreateIndex
CREATE INDEX "CVE_severity_idx" ON "CVE"("severity");

-- CreateIndex
CREATE INDEX "CVE_isExploited_idx" ON "CVE"("isExploited");

-- CreateIndex
CREATE INDEX "CVE_isKev_idx" ON "CVE"("isKev");

-- CreateIndex
CREATE UNIQUE INDEX "ArticleCVE_articleId_cveId_key" ON "ArticleCVE"("articleId", "cveId");

-- CreateIndex
CREATE UNIQUE INDEX "ThreatActor_name_key" ON "ThreatActor"("name");

-- CreateIndex
CREATE INDEX "ThreatActor_name_idx" ON "ThreatActor"("name");

-- CreateIndex
CREATE INDEX "ThreatActor_type_idx" ON "ThreatActor"("type");

-- CreateIndex
CREATE UNIQUE INDEX "ArticleActor_articleId_actorId_key" ON "ArticleActor"("articleId", "actorId");

-- CreateIndex
CREATE UNIQUE INDEX "MitreTechnique_techniqueId_key" ON "MitreTechnique"("techniqueId");

-- CreateIndex
CREATE INDEX "MitreTechnique_tactic_idx" ON "MitreTechnique"("tactic");

-- CreateIndex
CREATE INDEX "MitreTechnique_techniqueId_idx" ON "MitreTechnique"("techniqueId");

-- CreateIndex
CREATE UNIQUE INDEX "ArticleMitre_articleId_techniqueId_key" ON "ArticleMitre"("articleId", "techniqueId");

-- CreateIndex
CREATE INDEX "Report_type_idx" ON "Report"("type");

-- CreateIndex
CREATE INDEX "Report_createdAt_idx" ON "Report"("createdAt");

-- CreateIndex
CREATE INDEX "ChatMessage_sessionId_idx" ON "ChatMessage"("sessionId");

-- CreateIndex
CREATE INDEX "IngestLog_source_idx" ON "IngestLog"("source");

-- CreateIndex
CREATE INDEX "IngestLog_startedAt_idx" ON "IngestLog"("startedAt");
