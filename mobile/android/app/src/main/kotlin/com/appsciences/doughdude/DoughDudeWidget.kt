package com.appsciences.doughdude

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.SharedPreferences
import android.widget.RemoteViews
import es.antonborri.home_widget.HomeWidgetLaunchIntent
import es.antonborri.home_widget.HomeWidgetProvider

class DoughDudeWidget : HomeWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray, data: SharedPreferences) {
    ids.forEach { id ->
      val views = RemoteViews(context.packageName, R.layout.doughdude_widget).apply {
        setTextViewText(R.id.widget_total, data.getString("total", "$—"))
        setTextViewText(R.id.widget_accounts, data.getString("accounts", "Open DoughDude to refresh"))
        val isoDate = data.getString("updated", null)
        setTextViewText(R.id.widget_updated, if (isoDate == null) "Not updated yet" else "Updated $isoDate")
        setOnClickPendingIntent(R.id.widget_container, HomeWidgetLaunchIntent.getActivity(context, MainActivity::class.java))
      }
      manager.updateAppWidget(id, views)
    }
  }
}
