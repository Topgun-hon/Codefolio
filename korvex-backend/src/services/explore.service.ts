import {Project} from '@/models/project.model'

export const searchProjects = async (query: string) => {
    if(!query) return []

    return Project.find({
        $or: [
            {title : {$regex: query, $options: 'i'}},
            {descriptions : {$regex: query, $options: 'i'}},
            {tags : {$regex: query, $options: 'i'}},
        ]
    }).limit(20)
}

export const getTrendingProjects = async () => {
    return Project.find()
    .sort({likes: -1, views: -1 , createdAt: -1})
    .limit(10)
} 

export const getRecommendedProjects = async (userInterests: string[]) => {
    if(!userInterests || userInterests.length === 0){
        return getTrendingProjects()
    }

    return Project.find({
        tags: {$in: userInterests}
    }).sort({likes: -1, views: -1}).limit(10)
}