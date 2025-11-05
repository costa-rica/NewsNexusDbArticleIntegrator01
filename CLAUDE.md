# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NewsNexusDbArticleIntegrator01 is a TypeScript microservice that transfers articles from a smaller SQLite database to the main News Nexus database while handling primary key remapping and maintaining referential integrity.

**Core Challenge**: When articles are moved from the source database, they receive new `Article.id` values in the destination database. All related table rows (ArticleContent, ArticleApproved, ArticleStateContract, ArticleEntityWhoCategorizedArticleContracts02) must have their `articleId` foreign keys updated to reference the new primary key.

**Duplicate Handling**: Articles are identified as duplicates by their `Article.url` column. Duplicate articles and their related records are skipped during transfer.

## Environment Variables

```
NAME_APP=NewsNexusDbArticleIntegrator01
NAME_DB_SMALL=newsnexus09_llmAnalyzer.db
NAME_DB_NEWS_NEXUS_MAIN=newsnexus09.db
PATH_DATABASE=/Users/nick/Documents/_databases/NewsNexus09/
PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL=/Users/nick/Documents/_project_resources/NewsNexus09/article_integrator/state_count.xlsx
```

- `NAME_DB_SMALL`: Source database filename
- `NAME_DB_NEWS_NEXUS_MAIN`: Destination database filename
- `PATH_DATABASE`: Directory containing both database files
- `PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL`: Full path to Excel file specifying article transfer criteria by state

## Database Schema

Both databases use the **NewsNexusDb09** schema documented in `docs/DATABASE_OVERVIEW.md`. Key details:

- All tables managed through Sequelize ORM
- SQLite backend
- All tables have `createdAt` and `updatedAt` timestamps
- Foreign key relationships maintained through associations

### Tables Involved in Transfer

**Primary table**:
- `Articles` - Main article records with auto-incrementing `id` (PRIMARY KEY)

**Related tables requiring articleId updates**:
- `ArticleContent` - Full text content with scraping status (OPTIONAL - transfer if exists)
- `ArticleApproved` - Approval workflow tracking (REQUIRED - must exist with `isApproved = true`)
- `ArticleStateContract` - Many-to-many junction table linking articles to US states (REQUIRED - must have at least one record)
- `ArticleEntityWhoCategorizedArticleContracts02` - Flexible key-value categorization metadata (OPTIONAL - transfer if exists)

### Critical Schema Details

**Article Table**:
- `id`: INTEGER, PRIMARY KEY, AUTO_INCREMENT (will change during transfer)
- `url`: STRING, NULLABLE (used for duplicate detection)
- Other fields: publicationName, author, title, description, urlToImage, publishedDate, entityWhoFoundArticleId, newsApiRequestId, newsRssRequestId

**Foreign Key Columns to Update**:
- `ArticleContent.articleId`
- `ArticleApproved.articleId`
- `ArticleStateContract.articleId`
- `ArticleEntityWhoCategorizedArticleContracts02.articleId`

## Article State Selection Excel File

The service uses an Excel file to determine which articles to transfer based on state criteria.

**Excel File Structure**:
- **Sheet Name**: `state_count_request`
- **Columns**: `id`, `name`, `count`
  - `id`: Matches `State.id` from the database
  - `name`: Matches `State.name` from the database
  - `count`: Number of articles requested for this state
- **Last Row**: Special row with no `id`, `name` = "Sum of articles requested", `count` = total target

**Article Eligibility Criteria**:
An article is eligible for transfer if and only if:
1. Has at least one `ArticleApproved` record with `isApproved = true`
2. Has at least one `ArticleStateContract` record (linked to at least one state)

**Transfer Logic**:
1. Read the Excel file to get state-specific article counts
2. For each state with `count > 0`, select up to that many eligible articles associated with the state (via ArticleStateContract)
3. **Multi-State Article Handling**: If an article is linked to multiple states, it counts towards only ONE state's quota (use least computational method - e.g., first state encountered)
4. **Fallback Selection**: If state-specific counts don't meet the "Sum of articles requested" total, randomly select additional eligible articles from states with `count > 0` to reach the target
5. If insufficient articles are available, transfer only what exists
6. Track transferred articles to avoid selecting the same article twice

**State-Article Relationship**:
- Articles are linked to states through the `ArticleStateContract` junction table
- An article may be associated with multiple states
- When transferring an article, transfer ALL of its `ArticleStateContract` records (all state associations)
- Query strategy should join Articles with ArticleStateContract to filter by state

## Implementation Requirements

1. **Excel File Parsing**: Read and parse the Excel file to extract state transfer requirements
2. **Eligibility Filtering**: Query only articles that have:
   - At least one `ArticleApproved` record with `isApproved = true`
   - At least one `ArticleStateContract` record
3. **State-Based Selection**:
   - Query eligible articles joined with ArticleStateContract to select by state according to count specifications
   - Track transferred articles to avoid double-counting (articles linked to multiple states count towards only one state's quota)
   - Use least computational method for multi-state articles (e.g., first state encountered)
4. **Fallback Selection**: If state quotas don't meet total target, randomly select additional eligible articles from states with `count > 0`
5. **Transaction Safety**: All transfers for a single article and its related records should be wrapped in a database transaction
6. **Duplicate Detection**: Query destination database for existing `Article.url` before attempting transfer
7. **ID Mapping**: After inserting an Article record, capture the new auto-generated `id` and use it for all related record inserts
8. **Order of Operations**:
   - Read and parse Excel file to get state counts and total target
   - Query source database for eligible articles per state (respecting count limits)
   - Track selected articles to avoid duplicates across state selections
   - If total is not met, randomly select additional eligible articles from states with `count > 0`
   - For each article to transfer:
     - Check if Article.url exists in destination
     - If duplicate, skip entirely
     - If not duplicate, insert Article and capture new ID
     - Transfer ALL ArticleStateContract records (all state associations)
     - Transfer ArticleApproved records (required)
     - Transfer ArticleContent records (if exist)
     - Transfer ArticleEntityWhoCategorizedArticleContracts02 records (if exist)
9. **Error Handling**: Log articles that fail to transfer with detailed error messages
10. **Progress Tracking**: Log transfer progress including counts per state and overall totals

## NewsNexusDb09 Package

The database models are defined in the NewsNexusDb09 package. When working with the schema:

- Each table has a model class in `src/models/<Name>.ts`
- Models use Sequelize with TypeScript strict typing
- Connection setup in `src/models/_connection.ts`
- Associations defined in `src/models/_associations.ts`
- All models initialized through `initModels()` function
- Output directory: `dist/` for compiled JavaScript
- Source directory: `src/` for TypeScript

## Architecture Considerations

- Use Sequelize transactions for atomic operations
- Batch processing may be needed for large datasets
- Consider logging progress for long-running transfers
- Maintain referential integrity at all times
- Handle connection pooling for concurrent access to both databases
