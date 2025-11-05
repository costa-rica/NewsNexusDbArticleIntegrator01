import { Sequelize } from 'sequelize';
import { initArticle, Article } from './Article';
import { initArticleContent, ArticleContent } from './ArticleContent';
import { initArticleApproved, ArticleApproved } from './ArticleApproved';
import {
  initArticleStateContract,
  ArticleStateContract,
} from './ArticleStateContract';
import {
  initArticleEntityWhoCategorizedArticleContracts02,
  ArticleEntityWhoCategorizedArticleContracts02,
} from './ArticleEntityWhoCategorizedArticleContracts02';

export interface ModelSet {
  Article: typeof Article;
  ArticleContent: typeof ArticleContent;
  ArticleApproved: typeof ArticleApproved;
  ArticleStateContract: typeof ArticleStateContract;
  ArticleEntityWhoCategorizedArticleContracts02: typeof ArticleEntityWhoCategorizedArticleContracts02;
}

/**
 * Initialize all models for a given Sequelize instance
 */
export function initModels(sequelize: Sequelize): ModelSet {
  initArticle(sequelize);
  initArticleContent(sequelize);
  initArticleApproved(sequelize);
  initArticleStateContract(sequelize);
  initArticleEntityWhoCategorizedArticleContracts02(sequelize);

  return {
    Article,
    ArticleContent,
    ArticleApproved,
    ArticleStateContract,
    ArticleEntityWhoCategorizedArticleContracts02,
  };
}

export {
  Article,
  ArticleContent,
  ArticleApproved,
  ArticleStateContract,
  ArticleEntityWhoCategorizedArticleContracts02,
};
