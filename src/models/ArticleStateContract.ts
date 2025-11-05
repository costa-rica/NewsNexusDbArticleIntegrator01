import { DataTypes, Model, Optional, Sequelize } from 'sequelize';

interface ArticleStateContractAttributes {
  id: number;
  articleId: number;
  stateId: number;
  createdAt: Date;
  updatedAt: Date;
}

interface ArticleStateContractCreationAttributes
  extends Optional<
    ArticleStateContractAttributes,
    'id' | 'createdAt' | 'updatedAt'
  > {}

export class ArticleStateContract
  extends Model<
    ArticleStateContractAttributes,
    ArticleStateContractCreationAttributes
  >
  implements ArticleStateContractAttributes
{
  public id!: number;
  public articleId!: number;
  public stateId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export function initArticleStateContract(
  sequelize: Sequelize
): typeof ArticleStateContract {
  ArticleStateContract.init(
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
      stateId: {
        type: DataTypes.INTEGER,
        allowNull: false,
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
      modelName: 'ArticleStateContract',
      tableName: 'ArticleStateContracts',
      timestamps: true,
    }
  );
  return ArticleStateContract;
}
