import { requireAuth } from "../auth/auth.plugin";
import { errorHandler } from "../../middleware/error-handler";
import { itemsService } from "./index";
import {
  CheckOutBody,
  IdParams,
  ItemBody,
  ItemResponse,
  ItemsQuery,
  ItemsResponse,
} from "./items.schemas";

const detail = (summary: string) => ({
  tags: ["Items"],
  summary,
  security: [{ cookieAuth: [] }],
});

const itemsRoutes = requireAuth()
  .onError(({ code, error, set }) =>
    errorHandler({ code: String(code), error, set })
  )
  .get(
    "/",
    ({ user, accountId, query }) =>
      itemsService.list(user.id, accountId, query),
    {
      query: ItemsQuery,
      response: ItemsResponse,
      detail: detail("List account items"),
    }
  )
  .get(
    "/:id",
    ({ user, accountId, params }) =>
      itemsService.get(user.id, accountId, params.id),
    {
      params: IdParams,
      response: ItemResponse,
      detail: detail("Read an account item"),
    }
  )
  .post(
    "/",
    ({ user, accountId, body }) =>
      itemsService.create(user.id, accountId, body),
    {
      body: ItemBody,
      response: ItemResponse,
      detail: detail("Create an account item"),
    }
  )
  .patch(
    "/:id",
    ({ user, accountId, params, body }) =>
      itemsService.update(user.id, accountId, params.id, body),
    {
      params: IdParams,
      body: ItemBody,
      response: ItemResponse,
      detail: detail("Edit an account item"),
    }
  )
  .delete(
    "/:id",
    async ({ user, accountId, params, set }) => {
      await itemsService.remove(user.id, accountId, params.id);
      set.status = 204;

      return null;
    },
    { params: IdParams, detail: detail("Delete an account item") }
  )
  .post(
    "/:id/check-out",
    ({ user, accountId, params, body }) =>
      itemsService.checkOut(user.id, accountId, params.id, body),
    {
      params: IdParams,
      body: CheckOutBody,
      response: ItemResponse,
      detail: detail("Lend an item to a borrower"),
    }
  )
  .post(
    "/:id/check-in",
    ({ user, accountId, params }) =>
      itemsService.checkIn(user.id, accountId, params.id),
    {
      params: IdParams,
      response: ItemResponse,
      detail: detail("Return a lent item"),
    }
  );

export default itemsRoutes;
