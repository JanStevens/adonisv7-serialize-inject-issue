import User from '#models/user'
import UserTransformer from '#transformers/user_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class UsersController {
  async index({ serialize }: HttpContext) {
    const users = await User.query().paginate(1, 10)
    return serialize(UserTransformer.paginate(users.all(), users.getMeta()))
  }
}
