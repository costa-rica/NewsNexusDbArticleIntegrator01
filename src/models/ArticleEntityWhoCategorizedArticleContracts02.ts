import { DataTypes, Model, Optional, Sequelize } from 'sequelize';

interface ArticleEntityWhoCategorizedArticleContracts02Attributes {
  id: number;
  articleId: number;
  entityWhoCategorizesId: number;
  key: string | null;
  valueString: string | null;
  valueNumber: number | null;
  valueBoolean: boolean | null;
  createdAt: Date;
  updatedAt: Date;
}

interface ArticleEntityWhoCategorizedArticleContracts02CreationAttributes
  extends Optional<
    ArticleEntityWhoCategorizedArticleContracts02Attributes,
    | 'id'
    | 'key'
    | 'valueString'
    | 'valueNumber'
    | 'valueBoolean'
    | 'createdAt'
    | 'updatedAt'
  > {}

export class ArticleEntityWhoCategorizedArticleContracts02
  extends Model<
    ArticleEntityWhoCategorizedArticleContracts02Attributes,
    ArticleEntityWhoCategorizedArticleContracts02CreationAttributes
  >
  implements ArticleEntityWhoCategorizedArticleContracts02Attributes
{
  public id!: number;
  public articleId!: number;
  public entityWhoCategorizesId!: number;
  public key!: string | null;
  public valueString!: string | null;
  public valueNumber!: number | null;
  public valueBoolean!: boolean | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export function initArticleEntityWhoCategorizedArticleContracts02(
  sequelize: Sequelize
): typeof ArticleEntityWhoCategorizedArticleContracts02 {
  ArticleEntityWhoCategorizedArticleContracts02.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      articleId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      entityWhoCategorizesId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      key: {
        type: DataTypes.STRING,
      },
      valueString: {
        type: DataTypes.STRING,
      },
      valueNumber: {
        type: DataTypes.FLOAT,
      },
      valueBoolean: {
        type: DataTypes.BOOLEAN,
      },
      createdAt: {
        type: DataTypes.DATE,
      },
      updatedAt: {
        type: DataTypes.DATE,
      },
    },
    {
      sequelize,
      modelName: 'ArticleEntityWhoCategorizedArticleContracts02',
      tableName: 'ArticleEntityWhoCategorizedArticleContracts02',
      timestamps: true,
    }
  );
  return ArticleEntityWhoCategorizedArticleContracts02;
}
