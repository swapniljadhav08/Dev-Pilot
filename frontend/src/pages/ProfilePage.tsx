import { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { useAuthStore } from "@/stores/auth";
import { useUpdateProfile, useUpdatePassword, useCurrentUser } from "@/hooks/queries/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { User, Lock, Mail, Globe, Sparkles, Key, Check } from "lucide-react";

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useUpdateProfile();
  const updatePassword = useUpdatePassword();

  const [fullName, setFullName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [timezone, setTimezone] = useState(user?.timezone || "UTC");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const initials = (user?.name || user?.email || "DP").slice(0, 2).toUpperCase();

  useEffect(() => {
    if (user) {
      setFullName(user.name || "");
      setBio(user.bio || "");
      setAvatarUrl(user.avatarUrl || "");
      setTimezone(user.timezone || "UTC");
    }
  }, [user]);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(
      { fullName, bio, avatarUrl, timezone },
      {
        onSuccess: () => {
          toast.success("Profile updated successfully!");
        },
        onError: () => {
          toast.error("Failed to update profile.");
        },
      }
    );
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }
    updatePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          toast.success("Password changed successfully!");
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
        },
        onError: (err: any) => {
          const errMsg = err.response?.data?.error || "Failed to change password.";
          toast.error(errMsg);
        },
      }
    );
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Identity"
        title="User Profile"
        description="Manage your profile information, password, and account details."
      />

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {/* Left Column: Avatar & Summary */}
        <div className="space-y-6">
          <Card className="bg-surface border-border/70 overflow-hidden">
            <div className="h-24 bg-gradient-brand opacity-80" />
            <CardContent className="relative flex flex-col items-center pt-0 pb-6 text-center">
              <Avatar className="h-20 w-20 border-4 border-surface -mt-10 bg-gradient-brand shadow-lg">
                {avatarUrl ? (
                  <AvatarImage src={avatarUrl} alt={user?.name || ""} />
                ) : (
                  <AvatarFallback className="text-lg text-primary-foreground font-bold">
                    {initials}
                  </AvatarFallback>
                )}
              </Avatar>
              <h3 className="mt-3 text-lg font-bold text-white">{user?.name || "DevPilot User"}</h3>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
              {user?.bio && <p className="mt-3 text-xs text-muted-foreground/95 italic px-4">{user.bio}</p>}
            </CardContent>
          </Card>

          <Card className="bg-surface border-border/70">
            <CardHeader className="py-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Globe className="h-4 w-4 text-cyan-400" />
                System Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pb-6 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Account ID</span>
                <span className="font-mono text-[10px] text-white">{user?.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Role</span>
                <span className="capitalize text-white">{user?.role || "Member"}</span>
              </div>
              <div className="flex justify-between">
                <span>Timezone</span>
                <span className="text-white">{user?.timezone || "UTC"}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Update Forms */}
        <div className="md:col-span-2 space-y-6">
          {/* Edit Profile Details */}
          <Card className="bg-surface border-border/70">
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <User className="h-4 w-4 text-violet" />
                Profile Information
              </CardTitle>
              <CardDescription>Update your personal details and system metadata.</CardDescription>
            </CardHeader>
            <form onSubmit={handleUpdateProfile}>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="bg-background border-border/70"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="avatarUrl">Avatar URL</Label>
                  <Input
                    id="avatarUrl"
                    placeholder="https://example.com/avatar.jpg"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="bg-background border-border/70"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger id="timezone" className="bg-background border-border/70">
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">UTC (Coordinated Universal Time)</SelectItem>
                      <SelectItem value="GMT">GMT (Greenwich Mean Time)</SelectItem>
                      <SelectItem value="America/New_York">EST (Eastern Standard Time)</SelectItem>
                      <SelectItem value="America/Chicago">CST (Central Standard Time)</SelectItem>
                      <SelectItem value="America/Los_Angeles">PST (Pacific Standard Time)</SelectItem>
                      <SelectItem value="Asia/Kolkata">IST (Indian Standard Time)</SelectItem>
                      <SelectItem value="Asia/Tokyo">JST (Japan Standard Time)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell us about yourself…"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="bg-background border-border/70 min-h-[80px]"
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/20 pt-4 flex justify-end">
                <Button type="submit" disabled={updateProfile.isPending} className="bg-gradient-brand">
                  {updateProfile.isPending ? "Saving…" : "Save Changes"}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* Change Password */}
          <Card className="bg-surface border-border/70">
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Lock className="h-4 w-4 text-orange-400" />
                Change Password
              </CardTitle>
              <CardDescription>Secure your account with a strong, custom password.</CardDescription>
            </CardHeader>
            <form onSubmit={handleUpdatePassword}>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="bg-background border-border/70"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="bg-background border-border/70"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-background border-border/70"
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/20 pt-4 flex justify-end">
                <Button type="submit" disabled={updatePassword.isPending} className="bg-gradient-brand">
                  {updatePassword.isPending ? "Updating…" : "Update Password"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
