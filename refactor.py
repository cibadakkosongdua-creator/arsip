import re

with open('src/app/(dashboard)/page.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

content = "".join(lines)

# Move Aksi Cepat
aksi_cepat_start = -1
aksi_cepat_end = -1
for i, line in enumerate(lines):
    if "Aksi Cepat — Meteor card" in line:
        aksi_cepat_start = i
    if aksi_cepat_start != -1 and "</BlurFade>" in line and i > aksi_cepat_start:
        aksi_cepat_end = i
        break

if aksi_cepat_start != -1:
    aksi_cepat_lines = lines[aksi_cepat_start:aksi_cepat_end+1]
    aksi_cepat_str = "".join(aksi_cepat_lines)

    # Fix Aksi Cepat classes
    aksi_cepat_str = aksi_cepat_str.replace(
        'className="col-span-1 lg:col-span-3 h-full"',
        'className="col-span-1 md:col-span-2 lg:col-span-4 lg:row-span-2 h-full"'
    )

    # Remove old Aksi Cepat
    content = content.replace("".join(lines[aksi_cepat_start:aksi_cepat_end+1]), "")
else:
    aksi_cepat_str = ""

# Replace top layout
old_top = """      {/* ─── Aurora Hero Banner ─────────────────────────────────────────────── */}
      <div data-tour="aurora-hero">
        <AuroraHero stats={stats} isLoading={isLoadingStats} />
      </div>

      {/* Tour Button */}
      <div className="flex justify-end -mt-2">
        <TourButton />
      </div>
      {/* ─── Stat Cards ────────────────────────────────────────────────────── */}
      {isLoadingStats && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-200/60 dark:border-blue-800/30 text-xs text-blue-700 dark:text-blue-400">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shrink-0" />
          Memuat data dari database...
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">"""

new_top = """      {/* Tour Button */}
      <div className="flex justify-end">
        <TourButton />
      </div>

      {isLoadingStats && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-200/60 dark:border-blue-800/30 text-xs text-blue-700 dark:text-blue-400">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shrink-0" />
          Memuat data dari database...
        </div>
      )}

      {/* ─── BENTO GRID LAYOUT ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 lg:auto-rows-min">
        
        {/* 1. Hero */}
        <div data-tour="aurora-hero" className="col-span-1 md:col-span-2 lg:col-span-8">
          <AuroraHero stats={stats} isLoading={isLoadingStats} />
        </div>
        
""" + aksi_cepat_str

content = content.replace(old_top, new_top)

# Update Stat Card Classes
content = content.replace(
    '        {/* Card 1 — Surat Masuk */}\n        <BlurFade delay={0.1} inView className="h-full">',
    '        {/* Card 1 — Surat Masuk */}\n        <BlurFade delay={0.1} inView className="col-span-1 md:col-span-1 lg:col-span-2 h-full">'
)
content = content.replace(
    '        {/* Card 2 — Surat Keluar */}\n        <BlurFade delay={0.17} inView className="h-full">',
    '        {/* Card 2 — Surat Keluar */}\n        <BlurFade delay={0.17} inView className="col-span-1 md:col-span-1 lg:col-span-2 h-full">'
)
content = content.replace(
    '        {/* Card 3 — Perlu Disposisi (accent / highlighted) */}\n        <BlurFade delay={0.24} inView className="h-full">',
    '        {/* Card 3 — Perlu Disposisi (accent / highlighted) */}\n        <BlurFade delay={0.24} inView className="col-span-1 md:col-span-1 lg:col-span-2 h-full">'
)
content = content.replace(
    '        {/* Card 4 — SK Aktif */}\n        <BlurFade delay={0.31} inView className="h-full">',
    '        {/* Card 4 — SK Aktif */}\n        <BlurFade delay={0.31} inView className="col-span-1 md:col-span-1 lg:col-span-2 h-full">'
)

# Remove intermediate grids
content = content.replace('      </div>\n\n      {/* ─── Area Chart + Aksi Cepat ────────────────────────────────────────── */}\n      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">\n', '')
content = content.replace('      </div>\n\n      {/* ─── Recent Activity ────────────────────────────────────────────────── */}\n', '      {/* ─── Recent Activity ────────────────────────────────────────────────── */}\n')

# Update Area Chart and Activity Classes
content = content.replace(
    'className="col-span-1 lg:col-span-4 h-full"',
    'className="col-span-1 md:col-span-2 lg:col-span-7 h-full"'
)

content = content.replace(
    '      <BlurFade delay={0.54} inView>',
    '      <BlurFade delay={0.54} inView className="col-span-1 md:col-span-2 lg:col-span-5 h-full">'
)

with open('src/app/(dashboard)/page.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print('Refactoring successful')
