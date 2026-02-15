"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar, ChevronDown } from "lucide-react"

export type DateRange = {
  from: Date
  to: Date
  label: string
}

export type DatePreset = "7days" | "15days" | "30days" | "90days" | "all" | "custom"

interface DateFilterProps {
  value: DatePreset
  customRange?: { from: string; to: string }
  onChange: (preset: DatePreset, customRange?: { from: string; to: string }) => void
  className?: string
}

export function getDateRange(preset: DatePreset, customRange?: { from: string; to: string }): DateRange {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)
  
  switch (preset) {
    case "7days": {
      const from = new Date(today)
      from.setDate(from.getDate() - 7)
      from.setHours(0, 0, 0, 0)
      return { from, to: today, label: "Ultimos 7 dias" }
    }
    case "15days": {
      const from = new Date(today)
      from.setDate(from.getDate() - 15)
      from.setHours(0, 0, 0, 0)
      return { from, to: today, label: "Ultimos 15 dias" }
    }
    case "30days": {
      const from = new Date(today)
      from.setDate(from.getDate() - 30)
      from.setHours(0, 0, 0, 0)
      return { from, to: today, label: "Ultimos 30 dias" }
    }
    case "90days": {
      const from = new Date(today)
      from.setDate(from.getDate() - 90)
      from.setHours(0, 0, 0, 0)
      return { from, to: today, label: "Ultimos 90 dias" }
    }
    case "custom": {
      if (customRange) {
        const from = new Date(customRange.from)
        from.setHours(0, 0, 0, 0)
        const to = new Date(customRange.to)
        to.setHours(23, 59, 59, 999)
        return { 
          from, 
          to, 
          label: `${formatDateShort(from)} - ${formatDateShort(to)}` 
        }
      }
      // Default to 30 days if custom but no range
      const from = new Date(today)
      from.setDate(from.getDate() - 30)
      from.setHours(0, 0, 0, 0)
      return { from, to: today, label: "Ultimos 30 dias" }
    }
    case "all":
    default: {
      // Return a very old date to get all records
      const from = new Date(2020, 0, 1)
      return { from, to: today, label: "Todo el tiempo" }
    }
  }
}

function formatDateShort(date: Date): string {
  return date.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
  })
}

function formatDateInput(date: Date): string {
  return date.toISOString().split("T")[0]
}

export function DateFilter({ value, customRange, onChange, className }: DateFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [tempFrom, setTempFrom] = useState(customRange?.from || formatDateInput(new Date()))
  const [tempTo, setTempTo] = useState(customRange?.to || formatDateInput(new Date()))

  const range = getDateRange(value, customRange)

  const handlePresetChange = (preset: DatePreset) => {
    if (preset === "custom") {
      // Don't close, show date inputs
      onChange(preset, { from: tempFrom, to: tempTo })
    } else {
      onChange(preset)
      setIsOpen(false)
    }
  }

  const handleCustomApply = () => {
    onChange("custom", { from: tempFrom, to: tempTo })
    setIsOpen(false)
  }

  const presets: { value: DatePreset; label: string }[] = [
    { value: "7days", label: "Ultimos 7 dias" },
    { value: "15days", label: "Ultimos 15 dias" },
    { value: "30days", label: "Ultimos 30 dias" },
    { value: "90days", label: "Ultimos 90 dias" },
    { value: "all", label: "Todo el tiempo" },
    { value: "custom", label: "Rango personalizado" },
  ]

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          className={`gap-2 bg-transparent justify-between min-w-[180px] ${className}`}
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm">{range.label}</span>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="end">
        <div className="p-2 space-y-1">
          {presets.map((preset) => (
            <button
              key={preset.value}
              onClick={() => handlePresetChange(preset.value)}
              className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                value === preset.value
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {value === "custom" && (
          <div className="border-t border-border p-3 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Desde</Label>
                <Input
                  type="date"
                  value={tempFrom}
                  onChange={(e) => setTempFrom(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Hasta</Label>
                <Input
                  type="date"
                  value={tempTo}
                  onChange={(e) => setTempTo(e.target.value)}
                  max={formatDateInput(new Date())}
                  className="text-sm"
                />
              </div>
            </div>
            <Button onClick={handleCustomApply} size="sm" className="w-full">
              Aplicar
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
