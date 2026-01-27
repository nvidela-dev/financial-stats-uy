export default function Home() {
  return (
    <div className="flex flex-col items-center gap-12 py-12">
      <section className="flex max-w-xl flex-col items-center gap-4 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">
          Tus finanzas, claras y simples
        </h2>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          Subi tus estados de cuenta del banco y obtene estadisticas detalladas
          de tus gastos por categoria, mes a mes.
        </p>
      </section>

      <section className="w-full max-w-md rounded-lg border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          La zona de carga de archivos se implementara en un proximo PR.
        </p>
      </section>

      <section className="flex max-w-lg flex-col items-center gap-3">
        <h3 className="text-sm font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Como funciona
        </h3>
        <ol className="flex flex-col gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <li className="flex items-center gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium dark:bg-zinc-800">
              1
            </span>
            Elegis tus archivos CSV del banco
          </li>
          <li className="flex items-center gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium dark:bg-zinc-800">
              2
            </span>
            Tu navegador los lee en tu dispositivo
          </li>
          <li className="flex items-center gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium dark:bg-zinc-800">
              3
            </span>
            Ves tus estadisticas — nada sale de tu computadora
          </li>
        </ol>
      </section>

      <section className="rounded-lg bg-zinc-50 p-6 text-center text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
        <p>
          Tus estados de cuenta se procesan completamente en tu dispositivo. Tu
          informacion financiera nunca se sube a ningun servidor, no se almacena
          en ningun lado, y no se comparte con nadie. Cuando cerras esta pagina,
          tus datos desaparecen.
        </p>
      </section>
    </div>
  );
}
