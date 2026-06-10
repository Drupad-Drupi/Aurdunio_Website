import { Card, CardContent } from "@/components/ui/card";

export default function ProfileCard() {
  const user = null;

  return (
    <Card>
      <CardContent className="p-4 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">
            Reflect AI
          </h2>

          <p className="text-muted-foreground">
            {user ? `Welcome back!` : "Guest Mode"}
          </p>
        </div>

        <div className="text-lg">
          👤 {user ? "Drupad" : "Guest"}
        </div>
      </CardContent>
    </Card>
  );
}