<script lang="ts">
  import type { PartItem } from './data/parts';

  export let item: PartItem;
  export let showTitle = true;

  let activeIndex = 0;
  let touchStartX = 0;

  $: photos = item.photos ?? [];

  function goTo(index: number) {
    if (photos.length === 0) return;
    activeIndex = (index + photos.length) % photos.length;
  }

  function prev() {
    goTo(activeIndex - 1);
  }

  function next() {
    goTo(activeIndex + 1);
  }

  function handleTouchStart(event: TouchEvent) {
    touchStartX = event.touches[0].clientX;
  }

  function handleTouchEnd(event: TouchEvent) {
    const diff = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        prev();
      } else {
        next();
      }
    }
  }
</script>

<div class="itemCard">
  {#if item.status === 'open'}
    <span class="statusCorner statusCorner--open">募集中</span>
  {:else}
    <span class="statusCorner statusCorner--closed">終了</span>
  {/if}
  {#if showTitle}
    <h2 class="itemTitle">{item.title}</h2>
  {/if}
  {#if photos.length > 0}
    <div class="itemPhotos">
      <div
        class="itemPhotosViewport"
        on:touchstart={handleTouchStart}
        on:touchend={handleTouchEnd}
      >
        <div class="itemPhotosTrack" style="transform: translateX(-{activeIndex * 100}%);">
          {#each photos as photo, i}
            <img
              src={photo.src}
              alt={photo.alt}
              width="1024"
              height="768"
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          {/each}
        </div>

        {#if photos.length > 1}
          <button type="button" class="itemPhotosNav itemPhotosNav--prev" on:click={prev} aria-label="前の写真">
            <span class="material-icons">chevron_left</span>
          </button>
          <button type="button" class="itemPhotosNav itemPhotosNav--next" on:click={next} aria-label="次の写真">
            <span class="material-icons">chevron_right</span>
          </button>
        {/if}
      </div>

      {#if photos.length > 1}
        <div class="itemPhotosDots">
          {#each photos as _, i}
            <button
              type="button"
              class="itemPhotosDot"
              class:isActive={i === activeIndex}
              aria-label={`写真${i + 1}を表示`}
              on:click={() => goTo(i)}
            ></button>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
  <dl class="itemDetails">
    <div class="itemRow">
      <dt>募集開始</dt>
      <dd>{item.startDate}</dd>
    </div>
    {#each item.details as detail}
      <div class="itemRow">
        <dt>{detail.label}</dt>
        <dd>{@html detail.value}</dd>
      </div>
    {/each}
  </dl>
  {#if item.note}
    <p class="itemNote">{@html item.note}</p>
  {/if}
  {#if item.disclaimer}
    <p class="itemDisclaimer">{@html item.disclaimer}</p>
  {/if}
</div>

<style>
  .itemCard {
    position: relative;
    background-color: #fff;
    border-radius: 8px;
    padding: 32px;
    padding-top: 56px;
    margin-bottom: 32px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    overflow: hidden;
  }

  .itemTitle {
    font-size: 1.3rem;
    font-weight: bold;
    color: #333;
    margin: 0 0 20px;
    padding-bottom: 12px;
    border-bottom: 2px solid #eb1000;
  }

  .itemPhotos {
    margin-bottom: 20px;
  }

  .itemPhotosViewport {
    position: relative;
    overflow: hidden;
    border-radius: 6px;
    aspect-ratio: 4 / 3;
  }

  .itemPhotosTrack {
    display: flex;
    height: 100%;
    transition: transform 0.35s ease;
  }

  .itemPhotosTrack img {
    flex: 0 0 100%;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 0;
  }

  .itemPhotosNav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: none;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.45);
    color: #fff;
    cursor: pointer;
    transition: background 0.3s ease;
  }

  .itemPhotosNav:hover {
    background: rgba(0, 0, 0, 0.65);
  }

  .itemPhotosNav--prev {
    left: 10px;
  }

  .itemPhotosNav--next {
    right: 10px;
  }

  .itemPhotosDots {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin-top: 12px;
  }

  .itemPhotosDot {
    width: 8px;
    height: 8px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: #ddd;
    cursor: pointer;
    transition: background 0.3s ease;
  }

  .itemPhotosDot.isActive {
    background: #eb1000;
  }

  .statusCorner {
    position: absolute;
    top: 14px;
    left: -32px;
    z-index: 1;
    width: 130px;
    padding: 4px 0;
    text-align: center;
    transform: rotate(-45deg);
    font-size: 0.75rem;
    font-weight: bold;
    letter-spacing: 0.05em;
    color: #fff;
  }

  .statusCorner--open {
    background: #eb1000;
  }

  .statusCorner--closed {
    background: #888;
  }

  .itemDetails {
    margin: 0 0 16px;
  }

  .itemRow {
    display: flex;
    gap: 16px;
    padding: 8px 0;
    border-bottom: 1px solid #e8e8e8;
  }

  .itemRow dt {
    width: 100px;
    flex-shrink: 0;
    font-weight: 500;
    color: #666;
  }

  .itemRow dd {
    margin: 0;
    color: #333;
  }

  .itemRow dd :global(a) {
    color: #b81c25;
    text-decoration: underline;
  }

  .itemRow dd :global(a:hover) {
    color: #8a1019;
  }

  .itemNote {
    margin: 0 0 16px;
    line-height: 1.8;
    color: #444;
  }

  .itemDisclaimer {
    margin: 0;
    padding-top: 16px;
    border-top: 1px solid #e8e8e8;
    line-height: 1.8;
    font-size: 0.85rem;
    color: #888;
  }

  @media (max-width: 767px) {
    .itemCard {
      padding: 24px 20px;
      padding-top: 48px;
    }

    .statusCorner {
      top: 10px;
      left: -30px;
      width: 110px;
      font-size: 0.65rem;
    }

    .itemRow {
      flex-direction: column;
      gap: 4px;
    }

    .itemRow dt {
      width: auto;
    }

    .itemPhotosNav {
      width: 30px;
      height: 30px;
    }

    .itemPhotosNav .material-icons {
      font-size: 1.1rem;
    }
  }
</style>
