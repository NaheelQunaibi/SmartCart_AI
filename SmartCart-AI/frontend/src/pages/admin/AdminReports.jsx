import { useQuery } from '@tanstack/react-query';
import * as api from '../../api';
import { errorMessage } from '../../api/client';
import { Loader, ErrorBox } from '../../components/States';
import { money } from '../../utils/format';

export default function AdminReports() {
  const report = useQuery({ queryKey: ['reports'], queryFn: api.adminGetReports });
  const r = report.data;

  return (
    <section>
      <h1>Sales reports</h1>
      {report.isLoading && <Loader text="Loading report…" />}
      {report.isError && <ErrorBox message={errorMessage(report.error)} onRetry={report.refetch} />}
      {r && (
        <div className="grid stats">
          <div className="card stat"><p className="muted">Total orders</p><p className="num">{r.total_orders}</p></div>
          <div className="card stat"><p className="muted">Pending</p><p className="num">{r.pending_orders}</p></div>
          <div className="card stat"><p className="muted">Shipped</p><p className="num">{r.shipped_orders}</p></div>
          <div className="card stat"><p className="muted">Delivered revenue</p><p className="num">{money(r.delivered_revenue)}</p></div>
        </div>
      )}
    </section>
  );
}
