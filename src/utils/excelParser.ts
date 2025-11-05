import * as XLSX from 'xlsx';
import { config } from '../config/env';

export interface StateCountRequest {
  id: number | null; // null for "Sum of articles requested" row
  name: string;
  count: number;
}

export interface ExcelParseResult {
  stateRequests: StateCountRequest[];
  totalTarget: number;
}

/**
 * Parse the Excel file to extract state count requests
 */
export function parseStateCountExcel(): ExcelParseResult {
  try {
    // Read the Excel file
    const workbook = XLSX.readFile(config.PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL);

    // Get the "state_count_request" sheet
    const sheetName = 'state_count_request';
    const sheet = workbook.Sheets[sheetName];

    if (!sheet) {
      throw new Error(
        `Sheet "${sheetName}" not found in Excel file. Available sheets: ${workbook.SheetNames.join(
          ', '
        )}`
      );
    }

    // Convert sheet to JSON
    const data = XLSX.utils.sheet_to_json<{
      id?: number;
      name: string;
      count: number;
    }>(sheet);

    if (data.length === 0) {
      throw new Error('Excel sheet is empty');
    }

    // Parse all rows
    const allRows: StateCountRequest[] = data.map((row) => ({
      id: row.id !== undefined ? row.id : null,
      name: row.name,
      count: row.count,
    }));

    // Find the "Sum of articles requested" row (should be last)
    const sumRow = allRows.find(
      (row) =>
        row.id === null && row.name === 'Sum of articles requested'
    );

    if (!sumRow) {
      throw new Error(
        'Could not find "Sum of articles requested" row in Excel file'
      );
    }

    const totalTarget = sumRow.count;

    // Filter out the sum row to get only state requests
    const stateRequests = allRows.filter(
      (row) => row.id !== null && row.name !== 'Sum of articles requested'
    );

    console.log(`\n📊 Excel file parsed successfully:`);
    console.log(`   - Total states: ${stateRequests.length}`);
    console.log(`   - States with count > 0: ${stateRequests.filter((s) => s.count > 0).length}`);
    console.log(`   - Total target: ${totalTarget} articles\n`);

    return {
      stateRequests,
      totalTarget,
    };
  } catch (error) {
    throw new Error(
      `Failed to parse Excel file: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}
