import { NextFunction, Request, Response } from "express";
import * as exploreService from '@/services/explore.service'

export const search = async (req: Request, res: Response, next: NextFunction) => {
  try {

    const query = req.query.query as string

    const result = await exploreService.searchProjects(query)
    res.status(200).json(result)

  } catch (error) {
    next(error)
  }
}

export const trending = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const trendingProjects = await exploreService.getTrendingProjects()
    res.status(200).json(trendingProjects)
  } catch (error) {
    next(error)
  }
}

export const recommended = async (req: Request, res: Response, next: NextFunction) => {
  try {
    //Mock user interests 
    const userInterests = ['AI', 'Web', 'Cibersecurity']
    const recommendedProjects = await exploreService.getRecommendedProjects(userInterests)
    res.status(200).json(recommendedProjects)

  } catch (error) {
    next(error)
  }
}