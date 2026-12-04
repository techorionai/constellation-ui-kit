import { useMemo, useState } from 'react';
import { Badge, Title } from '@mantine/core';
import { DataTable, type DataTableSortStatus } from 'mantine-datatable';
import { dataTableDefaults } from '@techorionai/constellation-ui-kit';

interface Ticket {
  id: number;
  subject: string;
  status: 'Open' | 'Pending' | 'Resolved';
}

const STATUSES: Ticket['status'][] = ['Open', 'Pending', 'Resolved'];
const STATUS_COLORS: Record<Ticket['status'], string> = {
  Open: 'constellation',
  Pending: 'orange',
  Resolved: 'green',
};

const TICKETS: Ticket[] = Array.from({ length: 30 }, (_, index) => ({
  id: 1001 + index,
  subject: `Ticket subject ${String(30 - index).padStart(2, '0')}`,
  status: STATUSES[index % STATUSES.length]!,
}));

const PAGE_SIZE = 10;

/** Integration test A-I3: mantine-datatable on the Mantine version of the kit. */
export function TablePage() {
  const [page, setPage] = useState(1);
  const [sortStatus, setSortStatus] = useState<DataTableSortStatus<Ticket>>({
    columnAccessor: 'id',
    direction: 'asc',
  });
  const sorted = useMemo(() => {
    const key = sortStatus.columnAccessor as keyof Ticket;
    const rows = [...TICKETS].sort((a, b) => String(a[key]).localeCompare(String(b[key])));
    return sortStatus.direction === 'desc' ? rows.reverse() : rows;
  }, [sortStatus]);
  const records = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <Title order={1} id="tickets-table-title">
        Ticket table
      </Title>
      <DataTable<Ticket>
        {...dataTableDefaults}
        aria-labelledby="tickets-table-title"
        idAccessor="id"
        columns={[
          { accessor: 'id', title: 'ID', sortable: true },
          { accessor: 'subject', title: 'Subject', sortable: true },
          {
            accessor: 'status',
            title: 'Status',
            render: (ticket) => <Badge color={STATUS_COLORS[ticket.status]}>{ticket.status}</Badge>,
          },
        ]}
        records={records}
        totalRecords={TICKETS.length}
        recordsPerPage={PAGE_SIZE}
        page={page}
        onPageChange={setPage}
        sortStatus={sortStatus}
        onSortStatusChange={(status) => {
          setSortStatus(status);
          setPage(1);
        }}
      />
    </>
  );
}
