import { CreateGameForm } from "@/components/jeopardy/create-game-form";
import { CreateGameAIForm } from "@/components/jeopardy/create-game-ai-form";
import { SiteHeader } from "@/components/site-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function CreateGamePage() {
  const tab =
    "h-12 rounded-none border-2 border-ink bg-transparent px-5 text-base font-bold text-ink data-[state=active]:bg-ink data-[state=active]:text-white data-[state=active]:shadow-none";

  return (
    <div className="min-h-dvh">
      <SiteHeader current="create" />
      <main className="mx-auto w-full max-w-[1500px] px-4 pb-16 pt-2 md:px-8">
        <Tabs defaultValue="ai">
          <div className="flex flex-col justify-between gap-5 pb-6 md:flex-row md:items-end">
            <h1 className="font-headline text-6xl font-black uppercase leading-[0.85] md:text-8xl">Make your board</h1>
            <TabsList className="h-auto w-full rounded-none bg-transparent p-0 text-ink md:w-auto">
              <TabsTrigger value="ai" className={`${tab} flex-1 md:flex-none`}>
                AI writes it
              </TabsTrigger>
              <TabsTrigger value="manual" className={`${tab} -ml-0.5 flex-1 md:flex-none`}>
                I write it
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="ai" className="mt-0">
            <CreateGameAIForm />
          </TabsContent>
          <TabsContent value="manual" className="mt-0">
            <CreateGameForm />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
