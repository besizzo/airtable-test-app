import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { TextCell } from "./TextCell"
import { render } from "../../../test/test-utils"

describe("TextCell", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("renders display value initially", () => {
    render(<TextCell value="John" rowId={1} field="first_name" />)

    expect(screen.getByText("John")).toBeInTheDocument()
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument()
  })

  it("renders empty string for null value", () => {
    const { container } = render(<TextCell value={null} rowId={1} field="first_name" />)

    expect(container.querySelector("span")).toHaveTextContent("")
  })

  it("enters edit mode on click", async () => {
    const user = userEvent.setup()

    render(<TextCell value="John" rowId={1} field="first_name" />)

    await user.click(screen.getByText("John"))

    expect(screen.getByRole("textbox")).toBeInTheDocument()
    expect(screen.getByRole("textbox")).toHaveValue("John")
  })

  it("exits edit mode on Escape without saving", async () => {
    const user = userEvent.setup()

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          id: 1,
          first_name: "Johnny",
          last_name: "Doe",
          email: "john@example.com",
        }),
    } as Response)

    render(<TextCell value="John" rowId={1} field="first_name" />)

    await user.click(screen.getByText("John"))

    const input = screen.getByRole("textbox")
    await user.clear(input)
    await user.type(input, "Johnny")
    await user.keyboard("{Escape}")

    await waitFor(() => {
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument()
    })

    // Fetch should not have been called on escape
    expect(fetch).not.toHaveBeenCalled()
  })

  it("saves on Enter key", async () => {
    const user = userEvent.setup()

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          id: 1,
          first_name: "Johnny",
          last_name: "Doe",
          email: "john@example.com",
        }),
    } as Response)

    render(<TextCell value="John" rowId={1} field="first_name" />)

    await user.click(screen.getByText("John"))

    const input = screen.getByRole("textbox")
    await user.clear(input)
    await user.type(input, "Johnny")
    await user.keyboard("{Enter}")

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "/api/rows/1",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ first_name: "Johnny" }),
        })
      )
    })
  })

  it("saves on blur", async () => {
    const user = userEvent.setup()

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ id: 1, first_name: "Johnny" }),
    } as Response)

    render(
      <div>
        <TextCell value="John" rowId={1} field="first_name" />
        <button>Other element</button>
      </div>
    )

    await user.click(screen.getByText("John"))

    const input = screen.getByRole("textbox")
    await user.clear(input)
    await user.type(input, "Johnny")
    await user.click(screen.getByRole("button", { name: "Other element" }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled()
    })
  })

  it("does not save if value unchanged", async () => {
    const user = userEvent.setup()

    render(<TextCell value="John" rowId={1} field="first_name" />)

    await user.click(screen.getByText("John"))
    await user.keyboard("{Enter}")

    expect(fetch).not.toHaveBeenCalled()
  })
})
