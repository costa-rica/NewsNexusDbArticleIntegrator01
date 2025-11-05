import { QueryTypes } from 'sequelize';
import { sourceDb, sourceModels } from '../config/database';
import { StateCountRequest } from '../utils/excelParser';

/**
 * Get eligible article IDs (must have ArticleApproved.isApproved=true and at least one ArticleStateContract)
 */
async function getEligibleArticleIds(): Promise<number[]> {
  const query = `
    SELECT DISTINCT a.id
    FROM Articles a
    INNER JOIN ArticleApproveds aa ON a.id = aa.articleId
    INNER JOIN ArticleStateContracts asc ON a.id = asc.articleId
    WHERE aa.isApproved = 1
    ORDER BY a.id
  `;

  const results = await sourceDb.query<{ id: number }>(query, {
    type: QueryTypes.SELECT,
  });

  return results.map((r) => r.id);
}

/**
 * Get article IDs for a specific state (from eligible articles only)
 */
async function getArticleIdsForState(
  stateId: number,
  eligibleIds: number[]
): Promise<number[]> {
  if (eligibleIds.length === 0) {
    return [];
  }

  const query = `
    SELECT DISTINCT asc.articleId
    FROM ArticleStateContracts asc
    WHERE asc.stateId = :stateId
      AND asc.articleId IN (:eligibleIds)
    ORDER BY asc.articleId
  `;

  const results = await sourceDb.query<{ articleId: number }>(query, {
    type: QueryTypes.SELECT,
    replacements: {
      stateId,
      eligibleIds,
    },
  });

  return results.map((r) => r.articleId);
}

/**
 * Select articles based on state count requests
 * Returns array of article IDs to transfer
 */
export async function selectArticles(
  stateRequests: StateCountRequest[],
  totalTarget: number
): Promise<number[]> {
  console.log('🔍 Selecting articles based on state criteria...\n');

  // Get all eligible article IDs first
  const eligibleIds = await getEligibleArticleIds();
  console.log(`   Found ${eligibleIds.length} eligible articles\n`);

  if (eligibleIds.length === 0) {
    console.log('⚠️  No eligible articles found in source database');
    return [];
  }

  // Track selected articles to avoid duplicates
  const selectedIds = new Set<number>();

  // Filter state requests to only those with count > 0
  const activeStates = stateRequests.filter((s) => s.count > 0);

  // Select articles for each state
  for (const stateRequest of activeStates) {
    if (!stateRequest.id) continue; // Skip if no valid state ID

    const stateArticleIds = await getArticleIdsForState(
      stateRequest.id,
      eligibleIds
    );

    console.log(
      `   State "${stateRequest.name}" (ID: ${stateRequest.id}): ${stateArticleIds.length} available`
    );

    // Select up to the requested count, avoiding already selected articles
    let added = 0;
    for (const articleId of stateArticleIds) {
      if (added >= stateRequest.count) break;
      if (!selectedIds.has(articleId)) {
        selectedIds.add(articleId);
        added++;
      }
    }

    console.log(`      → Selected ${added} articles`);
  }

  console.log(
    `\n   Total selected from state quotas: ${selectedIds.size} articles`
  );

  // If we haven't met the total target, randomly select more from eligible articles
  if (selectedIds.size < totalTarget) {
    const remaining = totalTarget - selectedIds.size;
    console.log(
      `\n   Need ${remaining} more articles to reach target of ${totalTarget}`
    );

    // Get IDs of eligible articles not yet selected
    const unselectedIds = eligibleIds.filter((id) => !selectedIds.has(id));

    if (unselectedIds.length > 0) {
      // Randomly shuffle and select
      const shuffled = unselectedIds.sort(() => Math.random() - 0.5);
      const toAdd = Math.min(remaining, shuffled.length);

      for (let i = 0; i < toAdd; i++) {
        selectedIds.add(shuffled[i]);
      }

      console.log(`   Randomly added ${toAdd} more articles`);
    } else {
      console.log('   ⚠️  No more eligible articles available');
    }
  }

  const finalCount = selectedIds.size;
  console.log(`\n✓ Article selection complete: ${finalCount} articles selected`);

  if (finalCount < totalTarget) {
    console.log(
      `   ⚠️  Warning: Could only select ${finalCount} of ${totalTarget} requested articles\n`
    );
  } else {
    console.log('');
  }

  return Array.from(selectedIds);
}
