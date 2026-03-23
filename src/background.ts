import { buildSelectionInfo, extractSurroundingContextFromSelection, prependCapture } from './background-logic';
import { CaptureItem, SelectionInfo } from './types';

const MENU_ID = 'save-to-shorthand';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: '保存到速记',
    contexts: ['selection', 'link', 'image']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID) return;

  try {
    const selectionInfo = await getSelectionInfo(info);
    const item: CaptureItem = {
      id: generateId(),
      type: selectionInfo.type,
      title: tab?.title || '',
      url: tab?.url || '',
      content: selectionInfo.content,
      context: selectionInfo.context,
      timestamp: Date.now()
    };

    await saveItem(item);
    showNotification('保存成功！');
  } catch (error) {
    console.error('保存失败:', error);
    showNotification('保存失败，请重试');
  }
});

async function getSelectionInfo(info: chrome.contextMenus.OnClickData): Promise<SelectionInfo> {
  if (info.selectionText) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    let context = '';
    
    if (tab.id) {
      try {
        const results = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: getSurroundingContext
        });
        context = results[0].result as string || '';
      } catch (e) {
        console.error('获取上下文失败:', e);
      }
    }

    return buildSelectionInfo(info, context);
  }

  return buildSelectionInfo(info);
}

function getSurroundingContext(): string {
  return extractSurroundingContextFromSelection(document);
}

async function saveItem(item: CaptureItem): Promise<void> {
  const result = await chrome.storage.local.get('items');
  const items: CaptureItem[] = (result.items as CaptureItem[]) || [];

  const nextItems = prependCapture(items, item);
  await chrome.storage.local.set({ items: nextItems });
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function showNotification(message: string): void {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon48.svg',
    title: '速记',
    message
  });
}
