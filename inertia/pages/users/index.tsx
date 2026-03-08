import type { Data } from "@generated/data"

export const UsersIndex = ({ users }: { users: Data.User[] }) => {
  return <div>
    <h1>Users</h1>
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.fullName}</li>
      ))}
    </ul>
  </div>
}
