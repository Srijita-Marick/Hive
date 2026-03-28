import { createSublet } from "../actions";

export default function CreateSubletPage() {
  return (
    <div>
      <h1>Create a Sublet</h1>

      <form action={createSublet}>
        <div>
          <label>Title</label>
          <input type="text" placeholder="Enter title" />
        </div>

        <div>
          <label>Price</label>
          <input type="number" placeholder="Enter price" />
        </div>

        <div>
          <label>Description</label>
          <textarea placeholder="Enter description"></textarea>
        </div>

        <button type="submit">Submit</button>
      </form>
    </div>
  );
}