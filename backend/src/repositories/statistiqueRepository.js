import Intervention from "../models/Intervention.js"
import Secteur from "../models/Secteur.js"
import { STATUS } from "../utils/constants.js"

export const getBySector = async (filter) => {
    return Intervention.aggregate([
        {
            $match: filter
        },
        {
            $group: {
                _id: "$sectorId",
                total: { $sum: 1 },

                terminees: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", STATUS.TERMINEE] },
                            1,
                            0
                        ]
                    }
                },

                delaiMoyenMinutes: {
                    $avg: {
                        $cond: [
                            { $eq: ["$status", STATUS.TERMINEE] },
                            {
                                $divide: [
                                    {
                                        $subtract: [
                                            "$closedAt",
                                            "$createdAt"
                                        ]
                                    },
                                    60000
                                ]
                            },
                            null
                        ]
                    }
                }
            }
        },
        {
            $lookup: {
                from: Secteur.collection.name,
                localField: "_id",
                foreignField: "_id",
                as: "secteur"
            }
        },
        { $unwind: "$secteur" },
        {
            $project: {
                _id: 0,
                sectorId: "$_id",
                code: "$secteur.code",
                label: "$secteur.label",
                isActive: "$secteur.isActive",
                total: 1,
                terminees: 1,
                delaiMoyenMinutes: {
                    $round: ["$delaiMoyenMinutes", 2]
                }
            }
        },
        { $sort: { label: 1 } }
    ])
}