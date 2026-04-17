export interface IApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
}

export interface IPaginationQuery {
  page?: number;
  limit?: number;
}

export interface ISortQuery {
  sortBy?: string;
  order?: "asc" | "desc";
}

export type IQuery = IPaginationQuery & ISortQuery;
