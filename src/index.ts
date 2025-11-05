import { config } from './config/env';
import { testConnections, closeConnections } from './config/database';
import { parseStateCountExcel } from './utils/excelParser';
import { selectArticles } from './services/articleSelector';
import { transferArticles } from './services/articleTransfer';

/**
 * Main entry point for the article integrator service
 */
async function main() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('  News Nexus DB Article Integrator');
  console.log('═══════════════════════════════════════════════════════\n');

  console.log(`App: ${config.NAME_APP}`);
  console.log(`Source DB: ${config.NAME_DB_SMALL}`);
  console.log(`Destination DB: ${config.NAME_DB_NEWS_NEXUS_MAIN}`);
  console.log(`Excel File: ${config.PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL}\n`);

  try {
    // Step 1: Test database connections
    console.log('Step 1: Testing database connections...');
    await testConnections();

    // Step 2: Parse Excel file
    console.log('\nStep 2: Parsing Excel file...');
    const { stateRequests, totalTarget } = parseStateCountExcel();

    // Step 3: Select articles based on criteria
    console.log('Step 3: Selecting articles...');
    const selectedArticleIds = await selectArticles(stateRequests, totalTarget);

    if (selectedArticleIds.length === 0) {
      console.log('⚠️  No articles selected. Exiting.\n');
      return;
    }

    // Step 4: Transfer articles
    console.log('Step 4: Transferring articles...');
    const transferResult = await transferArticles(selectedArticleIds);

    // Final summary
    console.log('═══════════════════════════════════════════════════════');
    console.log('  Transfer Complete');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`  Total articles processed: ${selectedArticleIds.length}`);
    console.log(`  ✓ Successfully transferred: ${transferResult.successful}`);
    console.log(`  ⊘ Skipped (duplicates): ${transferResult.skipped}`);
    console.log(`  ✗ Failed: ${transferResult.failed}`);
    console.log('═══════════════════════════════════════════════════════\n');

    if (transferResult.failed > 0) {
      console.log('⚠️  Some articles failed to transfer. Review the logs above for details.\n');
    }
  } catch (error) {
    console.error('\n❌ Error occurred during execution:');
    console.error(error instanceof Error ? error.message : String(error));
    console.error('\nStack trace:');
    console.error(error instanceof Error ? error.stack : '');
    process.exit(1);
  } finally {
    // Close database connections
    await closeConnections();
  }
}

// Run the main function
main().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
