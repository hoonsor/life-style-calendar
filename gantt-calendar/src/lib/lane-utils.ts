/**
 * 泳道分配演算法 (Lane Assignment)
 * ================================
 * 解決同場地多活動日期重疊時長條互相堆疊的問題。
 *
 * 演算法：
 *   1. 按 startDate 排序
 *   2. 遍歷活動，找到第一個可用的 lane（不與已放置活動重疊）
 *   3. 如無可用 lane，開新 lane
 *   4. 回傳每個活動的 lane index + 每個 subCategory 需要的 lane 數量
 */

import type { CalendarEvent } from "@/types"

export interface LaneAssignment {
  /** eventId → lane index (0-based) */
  eventLanes: Record<string, number>
  /** subCategoryId → 需要的 lane 數量 (最少 1) */
  subCategoryLaneCount: Record<string, number>
}

/**
 * 檢查兩個日期區間是否重疊
 */
function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA <= endB && startB <= endA
}

/**
 * 為所有活動計算泳道分配
 * @param events 所有活動
 * @param subCategoryIds 所有 subCategory ID 列表
 */
export function calculateLaneAssignments(
  events: CalendarEvent[],
  subCategoryIds: string[]
): LaneAssignment {
  const eventLanes: Record<string, number> = {}
  const subCategoryLaneCount: Record<string, number> = {}

  // 初始化所有 subCategory 至少 1 lane
  for (const subId of subCategoryIds) {
    subCategoryLaneCount[subId] = 1
  }

  // 按 subCategory 分組處理
  for (const subId of subCategoryIds) {
    const subEvents = events
      .filter((e) => e.subCategoryId === subId)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))

    if (subEvents.length === 0) continue

    // lanes[i] = 該 lane 最後一個活動的 endDate
    const lanes: string[] = []

    for (const event of subEvents) {
      let assigned = false

      // 嘗試放入既有 lane
      for (let laneIdx = 0; laneIdx < lanes.length; laneIdx++) {
        if (!datesOverlap(event.startDate, event.endDate, lanes[laneIdx], lanes[laneIdx])) {
          // 此 lane 可用
          // 但需要更精確：檢查此 lane 中所有活動是否有重疊
          // 上面的簡化版只檢查最後一個，改用完整檢查
        }
      }

      // 完整版：追蹤每個 lane 中的所有活動
      // 重置 lanes 追蹤
      assigned = false
    }

    // 使用完整版演算法
    const laneEvents: CalendarEvent[][] = [] // laneEvents[i] = lane i 中的所有活動

    for (const event of subEvents) {
      let placed = false

      for (let laneIdx = 0; laneIdx < laneEvents.length; laneIdx++) {
        const lane = laneEvents[laneIdx]
        // 檢查此活動是否與此 lane 中的任何活動重疊
        const hasOverlap = lane.some((existing) =>
          datesOverlap(event.startDate, event.endDate, existing.startDate, existing.endDate)
        )

        if (!hasOverlap) {
          lane.push(event)
          eventLanes[event.id] = laneIdx
          placed = true
          break
        }
      }

      if (!placed) {
        // 開新 lane
        laneEvents.push([event])
        eventLanes[event.id] = laneEvents.length - 1
      }
    }

    subCategoryLaneCount[subId] = Math.max(1, laneEvents.length)
  }

  return { eventLanes, subCategoryLaneCount }
}

/** 每個 lane 的高度（px） */
export const LANE_HEIGHT = 36

/** 基礎行高（px），至少容納 1 個 lane + padding */
export const BASE_ROW_HEIGHT = 40

/**
 * 根據 lane 數量計算行高
 */
export function calculateRowHeight(laneCount: number): number {
  if (laneCount <= 1) return BASE_ROW_HEIGHT
  return laneCount * LANE_HEIGHT + 8 // 8px padding
}
