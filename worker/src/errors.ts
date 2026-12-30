import { Schema } from "effect"

export class NotFound extends Schema.TaggedError<NotFound>()("Api.NotFound", {}) {}
export class Unauthorized extends Schema.TaggedError<Unauthorized>()("Api.Unauthorized", {}) {}
export class InvalidBody extends Schema.TaggedError<InvalidBody>()("Api.InvalidBody", {}) {}
export class TooLarge extends Schema.TaggedError<TooLarge>()("Api.TooLarge", {}) {}
export class Internal extends Schema.TaggedError<Internal>()("Api.Internal", {}) {}
