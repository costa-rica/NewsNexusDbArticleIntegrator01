# News Nexus Db Article Integrator 01

The goal of this micro service is transfer articles from a smaller sqlite database whose name is stored in the .env variable NAME_DB_SMALL to the main news nexus sqlite database whose name is stored in the .env variable NAME_DB_NEWS_NEXUS_MAIN. These are both SQLite databases and use the exact same schame from the NewsNexusDb09 package. The documentation for the NewsNexusDb09 package is found in the docs/DATABASE_OVERVIEW.md file.

The core issue is that when we move the articles over from the Articles table in the NAME_DB_SMALL – each row will need new Article.id. We want to use the new primary key that will be given to the article in the NAME_DB_NEWS_NEXUS_MAIN. Then the ArticleContent, ArticleApproved, ArticleStateContract, and ArticleEntityWhoCategorizedArticleContracts02 tables all have an articleId column that needs to be correspondingly updated.

## Usage

### Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your actual paths
```

3. Build the project:
```bash
npm run build
```

### Running

Run the article integrator:
```bash
npm start
```

Or build and run in one command:
```bash
npm run dev
```

## env

```
NAME_APP=NewsNexusDbArticleIntegrator01
NAME_DB_SMALL=newsnexus09_llmAnalyzer.db
NAME_DB_NEWS_NEXUS_MAIN=newsnexus09.db
PATH_DATABASE=/Users/nick/Documents/_databases/NewsNexus09/
PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL=/Users/nick/Documents/_project_resources/NewsNexus09/article_integrator/state_count.xlsx
```

## Key Features

- **Eligibility Filtering** - Only transfers articles with `ArticleApproved.isApproved=true` and at least one state association
- **Excel-Based Configuration** - Reads state count requests from Excel file with `state_count_request` sheet
- **State-Based Selection** - Respects per-state article quotas defined in Excel
- **Multi-State Handling** - Articles linked to multiple states count towards only one quota
- **Fallback Random Selection** - Fills remaining quota with random eligible articles from approved states
- **Duplicate Detection** - Checks `Article.url` in destination database before transfer
- **Transaction Safety** - All related records transferred atomically with automatic rollback on error
- **ID Remapping** - Automatically handles new primary keys and updates all foreign key relationships
- **Comprehensive Logging** - Progress tracking and detailed error messages throughout transfer
- **Error Handling** - Graceful failure handling with detailed reporting

## Transfer Process

The service performs the following steps:

1. **Test Database Connections** - Validates connectivity to both source and destination databases
2. **Parse Excel File** - Reads state count requests from the configured Excel file
3. **Select Articles** - Identifies eligible articles based on state quotas and fallback logic
4. **Transfer Articles** - For each selected article, transfers:
   - Article record (with new auto-generated ID)
   - ArticleStateContract records (all state associations)
   - ArticleApproved records
   - ArticleContent records (if exist)
   - ArticleEntityWhoCategorizedArticleContracts02 records (if exist)
5. **Generate Summary** - Provides detailed report of successful, skipped (duplicates), and failed transfers

All transfers are wrapped in database transactions to ensure data integrity.

## Directions for Claude (OBE - see CLAUDE.md)

### Task

Build a TypeScript micro service that transfers articles from the Articles table in the NAME_DB_SMALL to the Articles table in the NAME_DB_NEWS_NEXUS_MAIN with new Article.id values.

Then transfer all rows from the related tables:

ArticleContent
ArticleApproved
ArticleStateContract
ArticleEntityWhoCategorizedArticleContracts02

to the related tables in the NAME_DB_NEWS_NEXUS_MAIN but with the new Article.id values.

#### Duplicate Articles

When articles are transferred from the NAME_DB_SMALL to the NAME_DB_NEWS_NEXUS_MAIN, we need to ensure that there are no duplicate articles. Duplicates will be identified by the Article.url column. If a duplicate is found, the article will not be transferred and neither will the rows in the related tables corresponding to this articleId.

#### Article State Selection Excel File

We want to be able to transfer articles based on certain criteria. We will a .env variable called PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL that points to an excel file that will contains a sheet called "state_count_request". This sheet will have columsn for id, name, and count. The id and name columns match the State table in the database. Excetpt for the last row which has no id and name is "Sum of articles requested".

The count column is the requested number of articles to transfer for that state. If the count is 0, then no articles will be transferred for that state. If the count cannot be fulfilled the service will just add more articles from any state that has been approved to meet the "Sum of articles requested". If there are not enough articles only transfer those that are available.
