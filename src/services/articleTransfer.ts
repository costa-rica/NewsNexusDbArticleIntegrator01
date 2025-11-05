import { Transaction } from 'sequelize';
import {
  sourceDb,
  destDb,
  sourceModels,
  destModels,
} from '../config/database';
import { Article } from '../models/Article';

export interface TransferResult {
  success: boolean;
  articleId: number;
  newArticleId?: number;
  skipped: boolean;
  reason?: string;
}

/**
 * Check if an article URL already exists in the destination database
 */
async function isDuplicateUrl(url: string | null): Promise<boolean> {
  if (!url) return false;

  const existing = await destModels.Article.findOne({
    where: { url },
  });

  return existing !== null;
}

/**
 * Transfer a single article and all its related records
 */
export async function transferArticle(
  articleId: number
): Promise<TransferResult> {
  let transaction: Transaction | undefined;

  try {
    // Fetch the article from source database
    const sourceArticle = await sourceModels.Article.findByPk(articleId);

    if (!sourceArticle) {
      return {
        success: false,
        articleId,
        skipped: true,
        reason: 'Article not found in source database',
      };
    }

    // Check for duplicate URL in destination
    if (await isDuplicateUrl(sourceArticle.url)) {
      return {
        success: false,
        articleId,
        skipped: true,
        reason: `Duplicate URL: ${sourceArticle.url}`,
      };
    }

    // Start transaction
    transaction = await destDb.transaction();

    // Insert the article into destination database (without id)
    const articleData = sourceArticle.toJSON();
    delete (articleData as any).id; // Remove id so auto-increment generates new one

    const newArticle = await destModels.Article.create(articleData, {
      transaction,
    });

    const newArticleId = newArticle.id;

    // Transfer ArticleStateContract records (REQUIRED)
    const stateContracts = await sourceModels.ArticleStateContract.findAll({
      where: { articleId },
    });

    for (const contract of stateContracts) {
      const contractData = contract.toJSON();
      delete (contractData as any).id;
      contractData.articleId = newArticleId;

      await destModels.ArticleStateContract.create(contractData, {
        transaction,
      });
    }

    // Transfer ArticleApproved records (REQUIRED)
    const approvals = await sourceModels.ArticleApproved.findAll({
      where: { articleId },
    });

    for (const approval of approvals) {
      const approvalData = approval.toJSON();
      delete (approvalData as any).id;
      approvalData.articleId = newArticleId;

      await destModels.ArticleApproved.create(approvalData, {
        transaction,
      });
    }

    // Transfer ArticleContent records (OPTIONAL)
    const contents = await sourceModels.ArticleContent.findAll({
      where: { articleId },
    });

    for (const content of contents) {
      const contentData = content.toJSON();
      delete (contentData as any).id;
      contentData.articleId = newArticleId;

      await destModels.ArticleContent.create(contentData, {
        transaction,
      });
    }

    // Transfer ArticleEntityWhoCategorizedArticleContracts02 records (OPTIONAL)
    const categorizations =
      await sourceModels.ArticleEntityWhoCategorizedArticleContracts02.findAll(
        {
          where: { articleId },
        }
      );

    for (const categorization of categorizations) {
      const categorizationData = categorization.toJSON();
      delete (categorizationData as any).id;
      categorizationData.articleId = newArticleId;

      await destModels.ArticleEntityWhoCategorizedArticleContracts02.create(
        categorizationData,
        {
          transaction,
        }
      );
    }

    // Commit transaction
    await transaction.commit();

    return {
      success: true,
      articleId,
      newArticleId,
      skipped: false,
    };
  } catch (error) {
    // Rollback on error
    if (transaction) {
      await transaction.rollback();
    }

    return {
      success: false,
      articleId,
      skipped: false,
      reason: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Transfer multiple articles
 */
export async function transferArticles(
  articleIds: number[]
): Promise<{
  successful: number;
  skipped: number;
  failed: number;
  results: TransferResult[];
}> {
  console.log(`\n🚀 Starting transfer of ${articleIds.length} articles...\n`);

  const results: TransferResult[] = [];
  let successful = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < articleIds.length; i++) {
    const articleId = articleIds[i];
    const result = await transferArticle(articleId);
    results.push(result);

    if (result.success) {
      successful++;
      console.log(
        `   [${i + 1}/${articleIds.length}] ✓ Article ${articleId} → ${result.newArticleId}`
      );
    } else if (result.skipped) {
      skipped++;
      console.log(
        `   [${i + 1}/${articleIds.length}] ⊘ Article ${articleId} skipped: ${result.reason}`
      );
    } else {
      failed++;
      console.error(
        `   [${i + 1}/${articleIds.length}] ✗ Article ${articleId} failed: ${result.reason}`
      );
    }
  }

  console.log(`\n📊 Transfer Summary:`);
  console.log(`   ✓ Successful: ${successful}`);
  console.log(`   ⊘ Skipped: ${skipped}`);
  console.log(`   ✗ Failed: ${failed}`);
  console.log(`   Total: ${articleIds.length}\n`);

  return {
    successful,
    skipped,
    failed,
    results,
  };
}
