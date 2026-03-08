# Serialize + Transformer Injection Issue

## Summary

When using `serialize()` with a transformer that uses dependency injection (e.g. `@inject()` in transformer methods or in classes used by the transformer), the container fails to resolve request-scoped dependencies such as `HttpContext`. The request returns **500** instead of **200** because the transformer’s dependencies cannot be injected correctly during serialization.

## What’s going wrong

- **Controller:** `UsersController#index` uses `serialize(UserTransformer.paginate(...))` to return paginated users.
- **Transformer:** `UserTransformer` extends `BaseTransformer` and its `toObject()` method uses `@inject()` to inject a helper `GetAppUrls`, which in turn depends on `HttpContext`.
- **Error:** When serialization runs, the container tries to resolve `GetAppUrls` and then `HttpContext`, but injection fails with:

  ```text
  Cannot inject "[class HttpContext]" in "[class GetAppUrls]"
  Container is not able to resolve "GetAppUrls" class dependencies. Did you forget to use @inject() decorator?
  ```

So **transformer injection is broken** in this flow: the same pattern that would work in a normal controller action fails when used inside a transformer invoked by `serialize()`.

## Error log (from test run)

```json
{
  "level": 50,
  "err": {
    "type": "RuntimeException",
    "message": "Cannot inject \"[class HttpContext]\" in \"[class GetAppUrls]\"",
    "stack": "Error\n    at inject (.../node_modules/@adonisjs/fold/build/index.js:410:59)\n    at <anonymous> (.../app/transformers/user_transformer.ts:14:1)\n    ...",
    "name": "RuntimeException",
    "status": 500,
    "code": "E_RUNTIME_EXCEPTION",
    "help": "Container is not able to resolve \"GetAppUrls\" class dependencies. Did you forget to use @inject() decorator?"
  },
  "msg": "Cannot inject \"[class HttpContext]\" in \"[class GetAppUrls]\""
}
```

The failure occurs when the transformer module is loaded and the container attempts to resolve `GetAppUrls` (and thus `HttpContext`) in a context where that resolution is not available.

## How to run the failing test

From the project root:

```bash
npm run test -- --files "tests/functional/users_controller.spec.ts"
```

This runs only the functional test for the users controller, which hits the `users.index` route and expects **200** but gets **500** because of the transformer injection error above.

## Relevant files

- `app/controllers/users_controller.ts` – uses `serialize(UserTransformer.paginate(...))`
- `app/transformers/user_transformer.ts` – `UserTransformer` with `@inject()` in `toObject()` and `GetAppUrls` depending on `HttpContext`
- `tests/functional/users_controller.spec.ts` – functional test that reproduces the issue
