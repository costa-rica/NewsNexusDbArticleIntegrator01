# News Nexus Db Article Integrator 01

The goal of this micro service is transfer articles from a smaller sqlite database whose name is stored in the .env variable NAME_DB_SMALL to the main news nexus sqlite database whose name is stored in the .env variable NAME_DB_NEWS_NEXUS_MAIN. These are both SQLite databases and use the exact same schame from the NewsNexusDb09 package. The documentation for the NewsNexusDb09 package is found in the docs/DATABASE_OVERVIEW.md file.

The core issue is that when we move the articles over from the Articles table in the NAME_DB_SMALL – each row will need new Article.id. We want to use the new primary key that will be given to the article in the NAME_DB_NEWS_NEXUS_MAIN. Then the ArticleContent, ArticleApproved, ArticleStateContract, and ArticleEntityWhoCategorizedArticleContracts02 tables all have an articleId column that needs to be correspondingly updated.

## Task

Build a TypeScript micro service that transfers articles from the Articles table in the NAME_DB_SMALL to the Articles table in the NAME_DB_NEWS_NEXUS_MAIN with new Article.id values.

Then transfer all rows from the related tables:

ArticleContent
ArticleApproved
ArticleStateContract
ArticleEntityWhoCategorizedArticleContracts02

to the related tables in the NAME_DB_NEWS_NEXUS_MAIN but with the new Article.id values.

### Duplicate Articles

When articles are transferred from the NAME_DB_SMALL to the NAME_DB_NEWS_NEXUS_MAIN, we need to ensure that there are no duplicate articles. Duplicates will be identified by the Article.url column. If a duplicate is found, the article will not be transferred and neither will the rows in the related tables corresponding to this articleId.

### Article State Selection Excel File

We want to be able to transfer articles based on certain criteria. We will a .env variable called PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL that points to an excel file that will contains a sheet called "state_count_request". This sheet will have columsn for id, name, and count. The id and name columns match the State table in the database. Excetpt for the last row which has no id and name is "Sum of articles requested".

The count column is the requested number of articles to transfer for that state. If the count is 0, then no articles will be transferred for that state. If the count cannot be fulfilled the service will just add more articles from any state that has been approved to meet the "Sum of articles requested". If there are not enough articles only transfer those that are available.

## env

```
NAME_APP=NewsNexusDbArticleIntegrator01
NAME_DB_SMALL=newsnexus09_llmAnalyzer.db
NAME_DB_NEWS_NEXUS_MAIN=newsnexus09.db
PATH_DATABASE=/Users/nick/Documents/_databases/NewsNexus09/
PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL=/Users/nick/Documents/_project_resources/NewsNexus09/article_integrator/state_count.xlsx
```
