<template>
  <MainLayout>
    <div class="flex flex-col gap-10">
      <section class="w-full bg-[#FAF8F5] px-4 py-16 sm:px-6 sm:py-20 lg:px-20 lg:py-24">
        <div class="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-8 sm:gap-10">
          <div class="flex w-full max-w-[800px] flex-col items-center gap-4">
            <div class="inline-flex items-center gap-2">
              <div class="h-px w-6 bg-[#121214]"></div>
              <span class="font-mono text-xs font-bold tracking-[0.24px] text-[#121214]">
                ARSIP TIPOGRAFI NUSANTARA
              </span>
            </div>
            <h1
              class="w-full text-center font-serif text-4xl font-extrabold leading-tight tracking-tight text-[#121214] sm:text-5xl sm:leading-[1.1] lg:text-6xl lg:leading-[1.1]">
              Temukan Rupa Huruf Berkarakter Lokal Indonesia
            </h1>
            <p class="w-full text-center text-base leading-relaxed text-[#8F897F] sm:text-lg sm:leading-[1.6]">
              AksaraNusa mengurasi rupa huruf premium dan gratis karya anak
              bangsa. Dari aksara adaptasi ragam hias hingga display modern
              untuk kebutuhan komersial Anda.
            </p>
          </div>
          <form
            class="flex w-full max-w-[720px] flex-col gap-3 rounded-xl border border-[#D1C9B8] bg-white p-3 sm:flex-row sm:items-center sm:gap-4 sm:py-2 sm:pl-5"
            @submit.prevent="handleSearch">
            <div class="flex min-w-0 flex-1 items-center gap-3 px-1 sm:px-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
                class="h-5 w-5 shrink-0 text-[#8F897F] sm:h-6 sm:w-6" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              <input v-model="searchQuery" type="search" placeholder="Cari nama font, desainer, atau gaya rupa..."
                aria-label="Cari font"
                class="w-full min-w-0 border-0 bg-transparent py-2 text-sm text-[#121214] outline-none placeholder:text-[#8F897F] focus:ring-0 sm:text-base" />
            </div>
            <button type="submit"
              class="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#121214] px-6 py-3 text-sm font-bold text-white transition-colors duration-200 hover:bg-[#333333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121214] sm:py-3">
              Temukan
            </button>
          </form>
          <div class="flex w-full max-w-[720px] flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span class="mr-1 font-mono text-xs font-normal tracking-wide text-[#8F897F]">
              POPULER:
            </span>
            <button v-for="tag in popularTags" :key="tag" type="button"
              class="rounded-full border border-[#D1C9B8] bg-white px-3 py-1.5 text-xs text-[#121214] transition-colors duration-200 hover:border-[#121214] hover:bg-[#121214] hover:text-white sm:text-sm"
              @click="selectTag(tag)">
              {{ tag }}
            </button>
          </div>
        </div>
      </section>
      <section class="w-full bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-20">
        <div class="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div class="flex flex-col items-start gap-2">
              <div class="inline-flex items-center gap-2">
                <div class="h-px w-6 bg-[#121214]"></div>
                <span class="font-mono text-xs font-bold tracking-[0.24px] text-[#121214]">
                  KATEGORI KLASIFIKASI
                </span>
              </div>
              <h2 class="font-serif text-3xl font-bold text-[#121214] sm:text-4xl">
                Telusuri Ragam Rupa Huruf
              </h2>
            </div>
            <RouterLink :to="{ name: 'catalog' }"
              class="w-fit text-sm font-semibold text-[#121214] transition-colors hover:text-[#8F897F]">
              Lihat Semua Gaya →
            </RouterLink>
          </div>
          <p v-if="isLoading" role="status" class="text-sm text-[#8F897F]">
            Memuat kategori font...
          </p>
          <p v-else-if="fontLoadError" role="alert" class="text-sm text-[#9A3D32]">
            {{ fontLoadError }}
          </p>
          <div v-else-if="categoryCards.length" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <RouterLink v-for="category in categoryCards" :key="category.name"
              :to="{ name: 'catalog', query: { category: category.name } }"
              class="group flex items-center gap-4 rounded-lg border border-[#D1C9B8] bg-white p-5 transition-colors duration-200 hover:border-[#121214] sm:p-6">
              <div
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#D1C9B8] bg-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"
                  class="h-6 w-6 text-[#121214]" aria-hidden="true">
                  <path d="M4 7V4h16v3" />
                  <path d="M9 20h6" />
                  <path d="M12 4v16" />
                </svg>
              </div>

              <div class="flex min-w-0 flex-col gap-1">
                <h3 class="text-sm font-bold text-[#121214] sm:text-base">
                  {{ category.name }}
                </h3>
                <p class="font-mono text-xs text-[#8F897F]">{{ category.count }} Font</p>
              </div>
            </RouterLink>
          </div>
          <p v-else class="text-sm text-[#8F897F]">
            Belum ada kategori font yang tersedia.
          </p>
        </div>
      </section>
      <section class="w-full bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-20">
        <div class="mx-auto flex w-full max-w-[1440px] flex-col gap-8 sm:gap-10">
          <div class="flex flex-col items-start gap-2">
            <div class="inline-flex items-center gap-2">
              <div class="h-px w-6 bg-[#121214]"></div>

              <span class="font-mono text-xs font-bold tracking-[0.24px] text-[#121214]">
                KOLEKSI FONT
              </span>
            </div>

            <h2 class="font-serif text-3xl font-bold text-[#121214] sm:text-4xl">
              Rupa Huruf dari Katalog
            </h2>
          </div>

          <div class="flex flex-col gap-5 sm:gap-6">
            <RouterLink v-if="featuredFonts[0]" :to="{ name: 'font-detail', params: { id: featuredFonts[0].id } }">
              <article
              class="flex w-full flex-col gap-6 rounded-xl border border-[#D1C9B8] bg-white p-5 transition-all duration-300 hover:border-[#8F897F] hover:shadow-md sm:gap-8 sm:p-8">
              <!-- Card Meta -->
              <div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-start">
                <div class="flex flex-col gap-1">
                  <h3 class="font-serif text-2xl font-bold text-[#121214] sm:text-[28px]">
                    {{ featuredFonts[0].name }}
                  </h3>

                  <p class="text-[13px] text-[#524E48]">
                    oleh
                    <span class="font-semibold text-[#121214]">{{ featuredFonts[0].designer }}</span>
                  </p>
                </div>

                <span
                  class="inline-flex max-w-full items-center rounded border border-[#D1C9B8] px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-wide text-[#8F897F]">
                  {{ featuredFonts[0].category }}
                </span>
              </div>

              <div class="flex min-h-[100px] w-full items-center overflow-hidden py-3 sm:min-h-[120px]">
                <p
                  class="w-full break-words font-serif text-[clamp(2rem,5vw,3rem)] font-normal leading-tight text-[#121214]">
                  {{ featuredFonts[0].previewText }}
                </p>
              </div>

              <div
                class="flex flex-col gap-4 border-t border-[#D1C9B8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <span class="font-mono text-xs text-[#8F897F]">
                  {{ featuredFonts[0].fontFamily }}
                </span>

                <span
                  class="inline-flex w-fit items-center gap-2 text-[13px] font-bold text-[#121214] transition-colors hover:text-[#8F897F]">
                  Lihat Detail

                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
                    class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </span>
              </div>
            </article>
            </RouterLink>
            <div class="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-2">
              <RouterLink v-if="featuredFonts[1]" :to="{ name: 'font-detail', params: { id: featuredFonts[1].id } }"
                class="block h-full">
                <article
                class="flex h-full min-h-[360px] min-w-0 flex-col gap-6 rounded-xl border border-[#D1C9B8] bg-white p-5 transition-all duration-300 hover:border-[#8F897F] hover:shadow-md sm:p-6">
                <!-- Card Meta -->
                <div class="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-start">
                  <div class="flex min-w-0 flex-col gap-1">
                    <h3 class="font-serif text-2xl font-bold text-[#121214]">
                      {{ featuredFonts[1].name }}
                    </h3>

                    <p class="text-[13px] text-[#524E48]">
                      oleh
                      <span class="font-semibold text-[#121214]">{{ featuredFonts[1].designer }}</span>
                    </p>
                  </div>

                  <span
                    class="inline-flex max-w-full items-center rounded border border-[#D1C9B8] px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-wide text-[#8F897F]">
                    {{ featuredFonts[1].category }}
                  </span>
                </div>

                <div class="flex min-h-[100px] flex-1 w-full items-center overflow-hidden py-3">
                  <p
                    class="w-full break-words font-serif text-[clamp(1.75rem,4vw,2.25rem)] font-normal leading-tight text-[#121214]"
                    :style="{ fontFamily: featuredFonts[1].fontFamily }">
                    {{ featuredFonts[1].previewText }}
                  </p>
                </div>

                <div
                  class="mt-auto flex flex-col gap-4 border-t border-[#D1C9B8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <span class="font-mono text-xs text-[#8F897F]">
                    {{ featuredFonts[1].fontFamily }}
                  </span>

                  <span
                    class="inline-flex w-fit items-center gap-2 text-[13px] font-bold text-[#121214] transition-colors hover:text-[#8F897F]">
                    Lihat Detail

                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"
                      aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </article>
              </RouterLink>
              <RouterLink v-if="featuredFonts[2]" :to="{ name: 'font-detail', params: { id: featuredFonts[2].id } }"
                class="block h-full">
                <article
                class="flex h-full min-h-[360px] min-w-0 flex-col gap-6 rounded-xl border border-[#D1C9B8] bg-white p-5 transition-all duration-300 hover:border-[#8F897F] hover:shadow-md sm:p-6">
                <!-- Card Meta -->
                <div class="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-start">
                  <div class="flex min-w-0 flex-col gap-1">
                    <h3 class="font-serif text-2xl font-bold text-[#121214]">
                      {{ featuredFonts[2].name }}
                    </h3>

                    <p class="text-[13px] text-[#524E48]">
                      oleh
                      <span class="font-semibold text-[#121214]">{{ featuredFonts[2].designer }}</span>
                    </p>
                  </div>

                  <span
                    class="inline-flex max-w-full items-center rounded border border-[#D1C9B8] px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-wide text-[#8F897F]">
                    {{ featuredFonts[2].category }}
                  </span>
                </div>

                <div class="flex min-h-[100px] flex-1 w-full items-center overflow-hidden py-3">
                  <p class="w-full break-words font-serif text-[clamp(1.75rem,4vw,2.25rem)] leading-relaxed text-[#121214]"
                    :style="{ fontFamily: featuredFonts[2].fontFamily }">
                    {{ featuredFonts[2].previewText }}
                  </p>
                </div>

                <div
                  class="mt-auto flex flex-col gap-4 border-t border-[#D1C9B8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <span class="font-mono text-xs text-[#8F897F]">
                    {{ featuredFonts[2].fontFamily }}
                  </span>

                  <span
                    class="inline-flex w-fit items-center gap-2 text-[13px] font-bold text-[#121214] transition-colors hover:text-[#8F897F]">
                    Lihat Detail

                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"
                      aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </article>
              </RouterLink>
            </div>
          </div>
        </div>
      </section>
      <section class="w-full bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-20">
        <div class="mx-auto flex w-full max-w-[1440px] flex-col gap-8 sm:gap-10">
          <div class="flex flex-col items-start gap-2">
            <div class="inline-flex items-center gap-2">
              <div class="h-px w-6 bg-[#121214]"></div>

              <span class="font-mono text-xs font-bold tracking-[0.24px] text-[#121214]">
                KOLEKSI FONT
              </span>
            </div>

            <h2 class="font-serif text-3xl font-bold text-[#121214] sm:text-4xl">
              Rupa Huruf dari Katalog
            </h2>
          </div>

          <div class="flex flex-col gap-5 sm:gap-6">
            <RouterLink v-if="featuredFonts[0]" :to="{ name: 'font-detail', params: { id: featuredFonts[0].id } }">
              <article
              class="flex w-full flex-col gap-6 rounded-xl border border-[#D1C9B8] bg-white p-5 transition-all duration-300 hover:border-[#8F897F] hover:shadow-md sm:gap-8 sm:p-8">
              <!-- Card Meta -->
              <div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-start">
                <div class="flex flex-col gap-1">
                  <h3 class="font-serif text-2xl font-bold text-[#121214] sm:text-[28px]">
                    {{ featuredFonts[0].name }}
                  </h3>

                  <p class="text-[13px] text-[#524E48]">
                    oleh
                    <span class="font-semibold text-[#121214]">{{ featuredFonts[0].designer }}</span>
                  </p>
                </div>

                <span
                  class="inline-flex max-w-full items-center rounded border border-[#D1C9B8] px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-wide text-[#8F897F]">
                  {{ featuredFonts[0].category }}
                </span>
              </div>

              <div class="flex min-h-[100px] w-full items-center overflow-hidden py-3 sm:min-h-[120px]">
                <p
                  class="w-full break-words font-serif text-[clamp(2rem,5vw,3rem)] font-normal leading-tight text-[#121214]">
                  {{ featuredFonts[0].previewText }}
                </p>
              </div>

              <div
                class="flex flex-col gap-4 border-t border-[#D1C9B8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <span class="font-mono text-xs text-[#8F897F]">
                  {{ featuredFonts[0].fontFamily }}
                </span>

                <span
                  class="inline-flex w-fit items-center gap-2 text-[13px] font-bold text-[#121214] transition-colors hover:text-[#8F897F]">
                  Lihat Detail

                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
                    class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </span>
              </div>
            </article>
            </RouterLink>
            <div class="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-2">
              <RouterLink v-if="featuredFonts[1]" :to="{ name: 'font-detail', params: { id: featuredFonts[1].id } }"
                class="block h-full">
                <article
                class="flex h-full min-h-[360px] min-w-0 flex-col gap-6 rounded-xl border border-[#D1C9B8] bg-white p-5 transition-all duration-300 hover:border-[#8F897F] hover:shadow-md sm:p-6">
                <!-- Card Meta -->
                <div class="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-start">
                  <div class="flex min-w-0 flex-col gap-1">
                    <h3 class="font-serif text-2xl font-bold text-[#121214]">
                      {{ featuredFonts[1].name }}
                    </h3>

                    <p class="text-[13px] text-[#524E48]">
                      oleh
                      <span class="font-semibold text-[#121214]">{{ featuredFonts[1].designer }}</span>
                    </p>
                  </div>

                  <span
                    class="inline-flex max-w-full items-center rounded border border-[#D1C9B8] px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-wide text-[#8F897F]">
                    {{ featuredFonts[1].category }}
                  </span>
                </div>

                <div class="flex min-h-[100px] flex-1 w-full items-center overflow-hidden py-3">
                  <p
                    class="w-full break-words font-serif text-[clamp(1.75rem,4vw,2.25rem)] font-normal leading-tight text-[#121214]"
                    :style="{ fontFamily: featuredFonts[1].fontFamily }">
                    {{ featuredFonts[1].previewText }}
                  </p>
                </div>

                <div
                  class="mt-auto flex flex-col gap-4 border-t border-[#D1C9B8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <span class="font-mono text-xs text-[#8F897F]">
                    {{ featuredFonts[1].fontFamily }}
                  </span>

                  <span
                    class="inline-flex w-fit items-center gap-2 text-[13px] font-bold text-[#121214] transition-colors hover:text-[#8F897F]">
                    Lihat Detail

                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"
                      aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </article>
              </RouterLink>
              <RouterLink v-if="featuredFonts[2]" :to="{ name: 'font-detail', params: { id: featuredFonts[2].id } }"
                class="block h-full">
                <article
                class="flex h-full min-h-[360px] min-w-0 flex-col gap-6 rounded-xl border border-[#D1C9B8] bg-white p-5 transition-all duration-300 hover:border-[#8F897F] hover:shadow-md sm:p-6">
                <!-- Card Meta -->
                <div class="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-start">
                  <div class="flex min-w-0 flex-col gap-1">
                    <h3 class="font-serif text-2xl font-bold text-[#121214]">
                      {{ featuredFonts[2].name }}
                    </h3>

                    <p class="text-[13px] text-[#524E48]">
                      oleh
                      <span class="font-semibold text-[#121214]">{{ featuredFonts[2].designer }}</span>
                    </p>
                  </div>

                  <span
                    class="inline-flex max-w-full items-center rounded border border-[#D1C9B8] px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-wide text-[#8F897F]">
                    {{ featuredFonts[2].category }}
                  </span>
                </div>

                <div class="flex min-h-[100px] flex-1 w-full items-center overflow-hidden py-3">
                  <p class="w-full break-words font-serif text-[clamp(1.75rem,4vw,2.25rem)] leading-relaxed text-[#121214]"
                    :style="{ fontFamily: featuredFonts[2].fontFamily }">
                    {{ featuredFonts[2].previewText }}
                  </p>
                </div>

                <div
                  class="mt-auto flex flex-col gap-4 border-t border-[#D1C9B8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <span class="font-mono text-xs text-[#8F897F]">
                    {{ featuredFonts[2].fontFamily }}
                  </span>

                  <span
                    class="inline-flex w-fit items-center gap-2 text-[13px] font-bold text-[#121214] transition-colors hover:text-[#8F897F]">
                    Lihat Detail

                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"
                      aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </article>
              </RouterLink>
            </div>
          </div>
        </div>
      </section>
      <section class="w-full bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-20">
        <div class="mx-auto flex w-full max-w-[1440px] flex-col gap-8 sm:gap-10">
          <div class="flex flex-col items-start gap-2">
            <div class="inline-flex items-center gap-2">
              <div class="h-px w-6 bg-[#121214]"></div>
              <span class="font-mono text-xs font-bold tracking-[0.24px] text-[#121214]">
                TALENTA LOKAL NUSANTARA
              </span>
            </div>
            <h2 class="font-serif text-3xl font-bold text-[#121214] sm:text-4xl">
              Kenali Para Perupa Huruf
            </h2>
          </div>
          <p v-if="designerLoading" role="status" class="text-sm text-[#8F897F]">
            Memuat data desainer...
          </p>
          <p v-else-if="designerLoadError" role="alert" class="text-sm text-[#9A3D32]">
            {{ designerLoadError }}
          </p>
          <div v-else-if="featuredDesigners.length"
            class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            <RouterLink v-for="designer in featuredDesigners" :key="designer.id"
              :to="{ name: 'designer-profile', params: { id: designer.id } }"
              class="flex flex-col items-center gap-5 rounded-xl border border-[#D1C9B8] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
              <img v-if="designer.avatar" :src="designer.avatar" :alt="`Foto profil ${designer.name}`" loading="lazy"
                class="h-[120px] w-[120px] rounded-full border border-[#D1C9B8] object-cover" />
              <div v-else
                class="flex h-[120px] w-[120px] items-center justify-center rounded-full border border-[#D1C9B8] bg-[#FAF8F5] font-serif text-3xl font-bold text-[#121214]"
                role="img" :aria-label="`Avatar ${designer.name}`">
                {{ designer.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase() }}
              </div>

              <div class="flex w-full flex-col items-center gap-1 text-center">
                <h3 class="font-serif text-xl font-bold text-[#121214]">
                  {{ designer.name }}
                </h3>
                <p class="text-[13px] text-[#524E48]">
                  {{ designer.studio || 'Studio belum tersedia' }}
                  <span v-if="designer.location"> · {{ designer.location }}</span>
                </p>
              </div>

              <div class="h-px w-10 bg-[#D1C9B8]"></div>
              <span class="text-center font-mono text-xs font-semibold tracking-wide text-[#8F897F]">
                {{ designer.fontCount }} FONT TERCATAT
              </span>
            </RouterLink>
          </div>
          <p v-else class="text-sm text-[#8F897F]">
            Belum ada data desainer yang tersedia.
          </p>
        </div>
      </section>
      <section class="w-full bg-[#121214] px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-20">
        <div class="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-10 lg:flex-row lg:gap-16 xl:gap-20">
          <div class="flex w-full flex-1 flex-col items-start gap-6">
            <div class="inline-flex items-center gap-2">
              <div class="h-px w-6 bg-white"></div>
              <span class="font-mono text-xs font-bold tracking-[0.24px] text-white">
                AKSARANUSA PREMIUM
              </span>
            </div>
            <h2
              class="w-full font-serif text-3xl font-extrabold leading-tight text-white sm:text-4xl sm:leading-[1.2] lg:text-[44px] lg:leading-[1.2]">
              Dukung Perupa Huruf Lokal, Tingkatkan Estetika Proyek Anda
            </h2>
            <p class="w-full text-base leading-[1.6] text-[#8F897F]">
              Dengan mengunduh lisensi premium atau melakukan donasi mikro, Anda
              berkontribusi langsung pada kelestarian kreativitas digital para
              desainer andal Indonesia.
            </p>
            <div class="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4">
              <RouterLink :to="{ name: 'catalog' }"
                class="inline-flex items-center justify-center rounded-md bg-white px-8 py-4 text-sm font-bold text-[#121214] transition-colors duration-200 hover:bg-[#D1C9B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Mulai Menelusuri
              </RouterLink>
              <RouterLink :to="{ name: 'designer-search' }"
                class="inline-flex items-center justify-center rounded-md border border-white px-8 py-4 text-sm font-bold text-white transition-colors duration-200 hover:bg-white hover:text-[#121214] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Temukan Desainer
              </RouterLink>
            </div>
          </div>
          <div
            class="flex min-h-[260px] w-full flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl border border-[#D1C9B8] bg-white p-6 sm:min-h-[320px] sm:p-10 lg:w-[45%] lg:flex-none">
            <span
              class="font-serif text-[100px] font-black leading-none tracking-[-7.2px] text-[#121214] sm:text-[120px]"
              aria-label="Aksara Jawa">
              ꦄ
            </span>
            <span class="text-center font-mono text-xs tracking-[0.26px] text-[#8F897F] sm:text-[13px]">
              BATIK GEOMETRIC SPECIMEN
            </span>
          </div>
        </div>
      </section>
    </div>
  </MainLayout>
</template>

<script>
import MainLayout from '@/components/layout/mainlayout.vue';
import ApiFont from '@/core/api/font/font.api';
import ApiDesigner from '@/core/api/designer.api';
import { readErrorResponse } from '@/core/utils/apiResponse';
import { defineComponent } from 'vue';

export default defineComponent({
  name: "HomeView",
  components: {
    MainLayout,
  },
  data() {
    return {
      fonts: [],
      designers: [],
      searchQuery: "",
      isLoading: false,
      fontLoadError: '',
      designerLoading: false,
      designerLoadError: '',
    };
  },

  computed: {
    featuredFonts() {
      return this.fonts.slice(0, 3);
    },
    categoryCards() {
      const counts = new Map();
      this.fonts.forEach((font) => {
        const category = font.category?.trim();
        if (category) counts.set(category, (counts.get(category) ?? 0) + 1);
      });

      return [...counts.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name, 'id'));
    },
    popularTags() {
      return [...this.categoryCards]
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'id'))
        .slice(0, 6)
        .map((category) => category.name);
    },
    featuredDesigners() {
      return this.designers.slice(0, 3);
    },
  },
  mounted() {
    this.getAll();
    this.getDesigners();
  },
  methods: {
    async getAll() {
      this.isLoading = true;
      this.fontLoadError = '';
      try {
        const response = await ApiFont.getAll();
        if (!Array.isArray(response)) {
          throw new TypeError('Font data must be an array.');
        }
        this.fonts = response;
      } catch (error) {
        console.error('Gagal mengambil data font:', error);
        this.fontLoadError = readErrorResponse(error, 'Data font tidak dapat dimuat dari database.');
      } finally {
        this.isLoading = false;
      }
    },
    async getDesigners() {
      this.designerLoading = true;
      this.designerLoadError = '';
      try {
        this.designers = await ApiDesigner.getAllUserName();
      } catch (error) {
        console.error('Gagal mengambil data desainer:', error);
        this.designerLoadError = readErrorResponse(error, 'Data desainer tidak dapat dimuat dari database.');
      } finally {
        this.designerLoading = false;
      }
    },
    handleSearch() {
      const query = this.searchQuery.trim();
      this.$router.push({
        name: 'catalog',
        query: query ? { search: query } : {},
      });
    },
    selectTag(category) {
      this.$router.push({ name: 'catalog', query: { category } });
    },
  },
});
</script>
