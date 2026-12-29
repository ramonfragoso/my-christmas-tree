import { ADD_CHOICES, addChoice, closeAddPicker, useAddPickerOpen } from "./addPicker"
import { useModelTileImages } from "./modelTiles"
import { useEditorDevice, usePickerFocus } from "./padState"
import { TacticalButton } from "./TacticalButton"
import { PanelSection, TacticalPanel } from "./TacticalPanel"

export function AddPicker() {
  const open = useAddPickerOpen()
  const images = useModelTileImages()
  const padding = useEditorDevice() !== "keyboard"
  const focus = usePickerFocus()
  if (!open) return null

  return (
    <div
      className="tactical fixed inset-0 z-[60] flex items-center justify-center bg-black/40"
      onClick={closeAddPicker}
    >
      <div onClick={(event) => event.stopPropagation()}>
        <TacticalPanel className="flex w-[34rem] flex-col gap-2">
          <PanelSection title="Add a Piece or Prop">
            <div className="grid grid-cols-5 gap-1.5">
              {ADD_CHOICES.map((choice, index) => (
                <button
                  key={choice.id}
                  type="button"
                  title={`Add ${choice.name}`}
                  aria-label={`Add ${choice.name}`}
                  className="tactical-tile flex items-end"
                  data-active={padding && index === focus}
                  style={
                    images[choice.id] ? { backgroundImage: `url(${images[choice.id]})` } : undefined
                  }
                  onClick={() => addChoice(choice)}
                >
                  <span className="w-full truncate bg-black/65 px-1 py-0.5 text-left text-[11px] text-white/90">
                    {choice.name}
                  </span>
                </button>
              ))}
            </div>
          </PanelSection>
          <TacticalButton shortcut="Esc" onClick={closeAddPicker}>
            Close
          </TacticalButton>
        </TacticalPanel>
      </div>
    </div>
  )
}
