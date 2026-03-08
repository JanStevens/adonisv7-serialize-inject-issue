import User from '#models/user'
import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'

test.group('PagesController', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('#index', async ({ client }) => {
    const users = await User.createMany([
      {
        fullName: 'John Doe',
        email: 'john.doe@example.com',
        password: 'password',
      },
      {
        fullName: 'Jane Doe',
        email: 'jane.doe@example.com',
        password: 'password',
      },
    ])
    const response = await client.visit('users.index')

    response.assertStatus(200)
    response.assertBodyContains({
      data: users.map((user) => ({ id: user.id })),
      meta: {
        total: users.length,
        perPage: 10,
        currentPage: 1,
      },
    })
  })
})
