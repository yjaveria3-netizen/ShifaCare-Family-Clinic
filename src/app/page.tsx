import { getSessionUser } from "@/lib/auth/session";
import { getClinicToday } from "@/lib/clinic-schedule";
import { list_doctors } from "@/lib/scheduling/tools";
import { ShifaCareApp } from "@/components/ShifaCareApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [sessionUser, doctors] = await Promise.all([
    getSessionUser(),
    Promise.resolve(list_doctors()),
  ]);

  const clinicToday = getClinicToday();

  return (
    <ShifaCareApp
      initialUser={sessionUser}
      clinicToday={clinicToday}
      doctors={doctors}
    />
  );
}
