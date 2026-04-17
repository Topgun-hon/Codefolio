export const apiResponse = (
  success: boolean,
  statusCode: number,
  message: string,
  data?: any,
) => {
  return {
    success,
    statusCode,
    message,
    data: data || null,
  };
};

export const sendResponse = (res: any, statusCode: number, response: any) => {
  res.status(statusCode).json(response);
};
