import { useFetch } from "./useFetch.js";
import { listOf, toAppointment } from "./adapters.js";

// v3 has no "get one appointment" endpoint, so we find it in the list.
export const useAppointment = (id) =>
  useFetch("/appointments", [id], (r) => {
    const found = listOf(r).find((x) => String(x.id) === String(id));
    if (!found) throw new Error("Appointment not found.");
    return toAppointment(found);
  }, true);
