import { inject } from '@adonisjs/core'
import { HttpContext } from '@adonisjs/core/http'
import type User from '#models/user'
import { BaseTransformer } from '@adonisjs/core/transformers'

@inject()
class GetAppUrls {
  constructor(protected ctx: HttpContext) {}
  handle() {
    return {
      url: this.ctx.request.url(),
    }
  }
}

export default class UserTransformer extends BaseTransformer<User> {
  @inject()
  toObject(getAppUrls: GetAppUrls) {
    return {
      ...this.pick(this.resource, [
        'id',
        'fullName',
        'email',
        'createdAt',
        'updatedAt',
        'initials',
      ]),
      url: getAppUrls.handle(),
    }
  }
}
