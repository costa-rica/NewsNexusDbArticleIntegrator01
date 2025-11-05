import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

export interface AppConfig {
  NAME_APP: string;
  NAME_DB_SMALL: string;
  NAME_DB_NEWS_NEXUS_MAIN: string;
  PATH_DATABASE: string;
  PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL: string;
}

function validateEnv(): AppConfig {
  const requiredVars = [
    'NAME_APP',
    'NAME_DB_SMALL',
    'NAME_DB_NEWS_NEXUS_MAIN',
    'PATH_DATABASE',
    'PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL',
  ];

  const missing = requiredVars.filter((v) => !process.env[v]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }

  return {
    NAME_APP: process.env.NAME_APP!,
    NAME_DB_SMALL: process.env.NAME_DB_SMALL!,
    NAME_DB_NEWS_NEXUS_MAIN: process.env.NAME_DB_NEWS_NEXUS_MAIN!,
    PATH_DATABASE: process.env.PATH_DATABASE!,
    PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL:
      process.env.PATH_AND_NAME_TO_ARTICLE_STATE_EXCEL!,
  };
}

export const config = validateEnv();

// Computed paths
export const dbPaths = {
  small: path.join(config.PATH_DATABASE, config.NAME_DB_SMALL),
  main: path.join(config.PATH_DATABASE, config.NAME_DB_NEWS_NEXUS_MAIN),
};
