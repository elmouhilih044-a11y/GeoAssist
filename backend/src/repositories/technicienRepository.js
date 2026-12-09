import User from "../models/User.js"
export const findOneAndUpdate = async (filter, update) => {
    return User.findOneAndUpdate(filter, update, {
        new: true,
        runValidators: true
    })
}