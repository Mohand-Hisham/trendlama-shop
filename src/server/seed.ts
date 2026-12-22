import { type Db, Int32 } from "mongodb";
import { searchText } from "@/lib/catalog";
import { collections, prepare, type ProductDoc } from "./db";
import { stockedProducts } from "./stock";

/** Writes the built-in range to the database and fills up the stock. Orders and reviews stay. */
export const seed = async (db: Db) => {
  await prepare(db);
  const { products } = collections(db);
  const range = stockedProducts();
  await products.bulkWrite(
    range.map(({ id, ...product }) => ({
      replaceOne: {
        filter: { _id: id },
        replacement: {
          ...product,
          stock: product.stock.map((item) => ({ ...item, left: new Int32(item.left) })),
          search: searchText({ id, ...product }),
        } as unknown as ProductDoc,
        upsert: true,
      },
    })),
    { ordered: false },
  );
  const { deletedCount } = await products.deleteMany({ _id: { $nin: range.map(({ id }) => id) } });
  return { written: range.length, removed: deletedCount };
};
